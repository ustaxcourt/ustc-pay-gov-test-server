export class TransactionNotFoundError extends Error {
  public readonly statusCode = 404;
  public readonly returnCode = 4061;

  constructor() {
    super("No data found for search criteria entered");
    this.name = "TransactionNotFoundError";
  }
}
