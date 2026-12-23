import { XMLParser } from "fast-xml-parser";
import { Request, Response } from "express";
import { createAppContext } from "../appContext";
import { xmlOptions } from "../xmlOptions";
import { authenticateRequest } from "./authenticateRequest";
import { handleLambdaError, handleLocalError } from "./handleError";
import { InvalidRequestError } from "../errors/InvalidRequestError";
import { AppContext } from "../types/AppContext";

const parser = new XMLParser({
  ...xmlOptions,
  parseTagValue: false,
});
export const lambdaAppContext = createAppContext();

async function handleSoapRequest(
  appContext: AppContext,
  soapRequest: string,
): Promise<string> {
  const jObj = parser.parse(soapRequest);

  const requestData = jObj["soapenv:Envelope"]["soapenv:Body"];
  const actionKey = Object.keys(requestData)[0];

  switch (actionKey) {
    case "tcs:startOnlineCollection":
      return appContext
        .useCases()
        .handleStartOnlineCollection(
          appContext,
          requestData[actionKey]["startOnlineCollectionRequest"],
        );

    case "tcs:completeOnlineCollection":
      return appContext
        .useCases()
        .handleCompleteOnlineCollection(
          appContext,
          requestData[actionKey]["completeOnlineCollectionRequest"],
        );

    case "tcs:completeOnlineCollectionWithDetails":
      return appContext
        .useCases()
        .handleCompleteOnlineCollectionWithDetails(
          appContext,
          requestData[actionKey]["completeOnlineCollectionWithDetailsRequest"],
        );

    case "tcs:getDetails":
      return appContext
        .useCases()
        .handleGetDetails(
          appContext,
          requestData[actionKey]["getDetailsRequest"],
        );

    default:
      throw new InvalidRequestError("Could not find correct API");
  }
}

export async function handleSoapRequestLocal(req: Request, res: Response) {
  try {
    authenticateRequest(req.headers);
    const result = await handleSoapRequest(res.locals.appContext, req.body);
    res.send(result);
  } catch (err) {
    handleLocalError(err, res);
  }
}

export const parseRequest = (requestBody?: string | null) => {
  if (!requestBody) {
    throw new InvalidRequestError("Missing body");
  }
};

export const handler = async (
  event: AWSLambda.APIGatewayProxyEvent,
): Promise<AWSLambda.APIGatewayProxyResult> => {
  const xmlHeaders = { "Content-Type": "application/xml; charset=UTF-8" };

  try {
    authenticateRequest(event.headers);
    parseRequest(event.body);

    const soapRequest = event.body;

    const result = await handleSoapRequest(lambdaAppContext, soapRequest!);
    return {
      statusCode: 200,
      body: result,
      headers: xmlHeaders,
    };
  } catch (err) {
    return handleLambdaError(err);
  }
};
