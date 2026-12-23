import type { AppContext } from "../types/AppContext";
import type { CompletedTransaction } from "../types/Transaction";
import { NotFoundError } from "../errors/NotFoundError";
import { TransactionNotFoundError } from "../errors/TransactionNotFoundError";

export type GetCompletedTransactionByAgencyTrackingId = (
  appContext: AppContext,
  agencyTrackingId: string,
) => Promise<CompletedTransaction>;

type AgencyTrackingIndex = {
  paygov_tracking_id: string;
};

const isMissingStorageObject = (err: unknown): boolean => {
  if (err instanceof NotFoundError) {
    return true;
  }

  if (typeof err !== "object" || err === null) {
    return false;
  }

  const error = err as {
    name?: string;
    Code?: string;
  };

  return error.name === "NoSuchKey" || error.Code === "NoSuchKey";
};

export const getCompletedTransactionByAgencyTrackingId: GetCompletedTransactionByAgencyTrackingId =
  async (appContext, agencyTrackingId) => {
    let contents: string;

    try {
      contents = await appContext
        .storageClient()
        .getFile(appContext, `transactions/by-agency/${agencyTrackingId}.json`);
    } catch (err) {
      if (isMissingStorageObject(err)) {
        throw new TransactionNotFoundError();
      }

      throw err;
    }

    const index = JSON.parse(contents) as AgencyTrackingIndex;

    if (
      !index ||
      typeof index.paygov_tracking_id !== "string" ||
      !index.paygov_tracking_id
    ) {
      throw new Error(`Invalid agency tracking index for ${agencyTrackingId}`);
    }

    return appContext
      .persistenceGateway()
      .getCompletedTransaction(appContext, index.paygov_tracking_id);
  };
