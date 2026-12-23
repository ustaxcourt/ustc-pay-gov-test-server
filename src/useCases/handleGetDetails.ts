import { InvalidRequestError } from "../errors/InvalidRequestError";
import { AppContext } from "../types/AppContext";
import {
  PaymentFrequencyType,
  PaymentType,
  TransactionType,
} from "../types/Transaction";
import { TransactionStatus } from "../types/TransactionStatus";
import { resolveTransactionStatus } from "../useCaseHelpers/resolveTransactionStatus";

export type GetDetailsRequest =
  | {
      paygov_tracking_id: string;
      agency_tracking_id?: never;
    }
  | {
      agency_tracking_id: string;
      paygov_tracking_id?: never;
    };

export type TransactionDetails = {
  transaction: {
    paygov_tracking_id: string;
    agency_tracking_id: string;
    transaction_amount: string;
    transaction_type: TransactionType;
    transaction_date: string;
    payment_date: string;
    transaction_status: TransactionStatus;
    payment_type: PaymentType;
    payment_frequency: PaymentFrequencyType;
    number_of_installments: number;
  };
};

export type GetDetailsResponse = {
  transactions: TransactionDetails[];
};

export type HandleGetDetails = (
  appContext: AppContext,
  request: GetDetailsRequest,
) => Promise<string>;

export const handleGetDetails: HandleGetDetails = async (
  appContext,
  request,
) => {
  const hasPaygovTrackingId =
    typeof request.paygov_tracking_id === "string" &&
    request.paygov_tracking_id.length > 0;

  const hasAgencyTrackingId =
    typeof request.agency_tracking_id === "string" &&
    request.agency_tracking_id.length > 0;

  if (hasPaygovTrackingId === hasAgencyTrackingId) {
    throw new InvalidRequestError("Exactly one tracking ID must be provided");
  }

  const persistenceGateway = appContext.persistenceGateway();

  const completedTransaction = hasPaygovTrackingId
    ? await persistenceGateway.getCompletedTransaction(
        appContext,
        request.paygov_tracking_id!,
      )
    : await persistenceGateway.getCompletedTransactionByAgencyTrackingId(
        appContext,
        request.agency_tracking_id!,
      );

  const initiatedTransaction = await appContext
    .persistenceGateway()
    .getInitiatedTransaction(appContext, completedTransaction.token);

  const transactionStatus: TransactionStatus =
    resolveTransactionStatus(initiatedTransaction);

  const getDetailsResponse: GetDetailsResponse = {
    transactions: [
      {
        transaction: {
          paygov_tracking_id: completedTransaction.paygov_tracking_id,
          agency_tracking_id: completedTransaction.agency_tracking_id,
          transaction_amount: completedTransaction.transaction_amount,
          transaction_type: completedTransaction.transaction_type,
          transaction_date: completedTransaction.transaction_date,
          payment_date: completedTransaction.payment_date,
          transaction_status: transactionStatus,
          payment_type: completedTransaction.payment_type,
          payment_frequency: completedTransaction.payment_frequency,
          number_of_installments: completedTransaction.number_of_installments,
        },
      },
    ],
  };

  return appContext.useCaseHelpers().buildXml({
    response: getDetailsResponse,
    responseType: "getDetailsResponse",
  });
};
