import type { AppContext } from "../types/AppContext";
import type { CompletedTransaction } from "../types/Transaction";
import { NotFoundError } from "../errors/NotFoundError";
import { TransactionNotFoundError } from "../errors/TransactionNotFoundError";
import { getCompletedTransactionByAgencyTrackingId } from "./getCompletedTransactionByAgencyTrackingId";

describe("getCompletedTransactionByAgencyTrackingId", () => {
  const agencyTrackingId = "AGENCY-123";
  const paygovTrackingId = "PAYGOV-456";

  const completedTransaction = {
    agency_tracking_id: agencyTrackingId,
    paygov_tracking_id: paygovTrackingId,
    token: "TOKEN-789",
    transaction_amount: "60.00",
    transaction_status: "Success",
  } as CompletedTransaction;

  const getFile = jest.fn();
  const getCompletedTransaction = jest.fn();

  const appContext = {
    storageClient: () => ({
      getFile,
    }),
    persistenceGateway: () => ({
      getCompletedTransaction,
    }),
  } as unknown as AppContext;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns the completed transaction when the agency index exists", async () => {
    getFile.mockResolvedValueOnce(
      JSON.stringify({
        paygov_tracking_id: paygovTrackingId,
      }),
    );

    getCompletedTransaction.mockResolvedValueOnce(completedTransaction);

    const result = await getCompletedTransactionByAgencyTrackingId(
      appContext,
      agencyTrackingId,
    );

    expect(result).toEqual(completedTransaction);

    expect(getFile).toHaveBeenCalledWith(
      appContext,
      `transactions/by-agency/${agencyTrackingId}.json`,
    );

    expect(getCompletedTransaction).toHaveBeenCalledWith(
      appContext,
      paygovTrackingId,
    );
  });

  it("throws TransactionNotFoundError when the local agency index is missing", async () => {
    getFile.mockRejectedValueOnce(new NotFoundError("File not found"));

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toBeInstanceOf(TransactionNotFoundError);

    expect(getCompletedTransaction).not.toHaveBeenCalled();
  });

  it("throws TransactionNotFoundError when S3 returns NoSuchKey", async () => {
    const error = Object.assign(new Error("No such key"), {
      name: "NoSuchKey",
    });

    getFile.mockRejectedValueOnce(error);

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toBeInstanceOf(TransactionNotFoundError);

    expect(getCompletedTransaction).not.toHaveBeenCalled();
  });

  it("throws when the agency index has no paygov_tracking_id", async () => {
    getFile.mockResolvedValueOnce(JSON.stringify({}));

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toThrow(`Invalid agency tracking index for ${agencyTrackingId}`);

    expect(getCompletedTransaction).not.toHaveBeenCalled();
  });

  it("throws when the agency index has an empty paygov_tracking_id", async () => {
    getFile.mockResolvedValueOnce(
      JSON.stringify({
        paygov_tracking_id: "",
      }),
    );

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toThrow(`Invalid agency tracking index for ${agencyTrackingId}`);

    expect(getCompletedTransaction).not.toHaveBeenCalled();
  });

  it("throws when the agency index contains invalid JSON", async () => {
    getFile.mockResolvedValueOnce("{invalid-json");

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toThrow(SyntaxError);

    expect(getCompletedTransaction).not.toHaveBeenCalled();
  });

  it("propagates unexpected storage errors", async () => {
    const storageError = new Error("S3 connection failed");

    getFile.mockRejectedValueOnce(storageError);

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toBe(storageError);

    expect(getCompletedTransaction).not.toHaveBeenCalled();
  });

  it("propagates errors when the referenced completed transaction cannot be retrieved", async () => {
    const storageError = new Error("Referenced completed transaction missing");

    getFile.mockResolvedValueOnce(
      JSON.stringify({
        paygov_tracking_id: paygovTrackingId,
      }),
    );

    getCompletedTransaction.mockRejectedValueOnce(storageError);

    await expect(
      getCompletedTransactionByAgencyTrackingId(appContext, agencyTrackingId),
    ).rejects.toBe(storageError);
  });
});
