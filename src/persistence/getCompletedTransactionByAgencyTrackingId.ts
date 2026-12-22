import type { AppContext } from "../types/AppContext";
import type { CompletedTransaction } from "../types/Transaction";

export type GetCompletedTransactionByAgencyTrackingId = (
  appContext: AppContext,
  agencyTrackingId: string,
) => Promise<CompletedTransaction>;

type AgencyTrackingIndex = {
  paygov_tracking_id: string;
};

export const getCompletedTransactionByAgencyTrackingId: GetCompletedTransactionByAgencyTrackingId =
  async (appContext, agencyTrackingId) => {
    const contents = await appContext
      .storageClient()
      .getFile(appContext, `transactions/by-agency/${agencyTrackingId}.json`);

    const index = JSON.parse(contents) as AgencyTrackingIndex;

    if (
      typeof index.paygov_tracking_id !== "string" ||
      !index.paygov_tracking_id
    ) {
      throw new Error(`Invalid agency tracking index for ${agencyTrackingId}`);
    }

    return appContext
      .persistenceGateway()
      .getCompletedTransaction(appContext, index.paygov_tracking_id);
  };
