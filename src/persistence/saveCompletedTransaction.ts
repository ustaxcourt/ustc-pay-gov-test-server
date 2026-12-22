import type { CompletedTransaction } from "../types/Transaction";
import type { AppContext } from "../types/AppContext";

export type SaveCompletedTransaction = (
  appContext: AppContext,
  transaction: CompletedTransaction,
) => Promise<void>;

export const saveCompletedTransaction: SaveCompletedTransaction = async (
  appContext,
  transaction,
) => {
  const storageClient = appContext.storageClient();

  // Preserve the existing Pay.gov tracking ID lookup.
  await storageClient.saveFile(appContext, {
    key: `transactions/${transaction.paygov_tracking_id}.json`,
    data: JSON.stringify(transaction),
  });

  await storageClient.saveFile(appContext, {
    key: `transactions/by-agency/${transaction.agency_tracking_id}.json`,
    data: JSON.stringify({
      paygov_tracking_id: transaction.paygov_tracking_id,
    }),
  });
};
