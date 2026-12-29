import { showPayPage } from "../useCases/showPayPage";
import fs from "fs";
import path from "path";

const urlSuccess = "http://example.com/success";
const urlCancel = "https://example.com/cancel";

const getAttribute = (attributes: string, name: string) =>
  attributes.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];

// Only meant for our own pay.html, where links contain plain text.
const getLinks = (html: string) =>
  [...html.matchAll(/<a\s([^>]*)>([^<]*)<\/a>/g)].map(
    ([, attributes, text]) => ({
      href: getAttribute(attributes, "href"),
      method: getAttribute(attributes, "data-payment-method"),
      status: getAttribute(attributes, "data-payment-status"),
      text: text.trim(),
    }),
  );

describe("showPayPage", () => {
  it("renders HTML with all links and correct data attributes", async () => {
    const payHtmlPath = path.join(__dirname, "../static/html/pay.html");
    const payHtml = fs.readFileSync(payHtmlPath, "utf-8");

    const appContext = {
      persistenceGateway: () => ({
        getInitiatedTransaction: jest.fn().mockResolvedValue({
          url_success: urlSuccess,
          url_cancel: urlCancel,
        }),
      }),
      storageClient: () => ({
        getFile: jest.fn().mockResolvedValue(payHtml),
      }),
    } as unknown as Parameters<typeof showPayPage>[0];

    const html = await showPayPage(appContext, { token: "tok" });

    expect(getLinks(html)).toEqual([
      {
        href: urlSuccess,
        method: "PAYPAL",
        status: "Success",
        text: "Complete Payment (PayPal - Success)",
      },
      {
        href: urlSuccess,
        method: "PLASTIC_CARD",
        status: "Success",
        text: "Complete Payment (Credit Card - Success)",
      },
      {
        href: urlSuccess,
        method: "ACH",
        status: "Success",
        text: "Complete Payment (ACH - Success)",
      },
      {
        href: urlSuccess,
        method: "PLASTIC_CARD",
        status: "Failed",
        text: "Complete Payment (Credit Card - Failed)",
      },
      {
        href: urlSuccess,
        method: "ACH",
        status: "Failed",
        text: "Complete Payment (ACH - Failed)",
      },
      {
        href: urlSuccess,
        method: "PAYPAL",
        status: "Failed",
        text: "Complete Payment (PayPal - Failed)",
      },
      {
        href: urlCancel,
        method: undefined,
        status: undefined,
        text: "Cancel Payment",
      },
    ]);
  });
});
