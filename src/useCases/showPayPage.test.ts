import { showPayPage } from "../useCases/showPayPage";
import { JSDOM } from "jsdom";
import fs from "fs";
import path from "path";

describe("showPayPage", () => {
  it("renders HTML with all links and correct data attributes", async () => {
    const payHtmlPath = path.join(__dirname, "../static/html/pay.html");
    const payHtml = fs.readFileSync(payHtmlPath, "utf-8");

    const urlSuccess = "http://example.com/success";
    const urlCancel = "https://example.com/cancel";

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

    // Parse the rendered HTML, not the original template.
    const dom = new JSDOM(html);
    const document = dom.window.document;

    const links = document.querySelectorAll("a");

    // PAYPAL Success, PLASTIC_CARD Success, ACH Success,
    // PLASTIC_CARD Failed, ACH Failed, PAYPAL Failed, Cancel
    expect(links).toHaveLength(7);

    const paymentLinks = [
      {
        method: "PAYPAL",
        status: "Success",
        text: "Complete Payment (PayPal - Success)",
      },
      {
        method: "PLASTIC_CARD",
        status: "Success",
        text: "Complete Payment (Credit Card - Success)",
      },
      {
        method: "ACH",
        status: "Success",
        text: "Complete Payment (ACH - Success)",
      },
      {
        method: "PLASTIC_CARD",
        status: "Failed",
        text: "Complete Payment (Credit Card - Failed)",
      },
      {
        method: "ACH",
        status: "Failed",
        text: "Complete Payment (ACH - Failed)",
      },
      {
        method: "PAYPAL",
        status: "Failed",
        text: "Complete Payment (PayPal - Failed)",
      },
    ];

    for (const { method, status, text } of paymentLinks) {
      const link = document.querySelector(
        `a[data-payment-method="${method}"][data-payment-status="${status}"]`,
      );

      expect(link).not.toBeNull();
      expect(link?.getAttribute("href")).toBe(urlSuccess);
      expect(link?.textContent).toContain(text);
    }

    const cancelLink = document.querySelector(`a[href="${urlCancel}"]`);

    expect(cancelLink).not.toBeNull();
    expect(cancelLink?.textContent).toContain("Cancel Payment");

    // Ensure template placeholders were replaced.
    expect(html).not.toContain("%%urlSuccess%%");
    expect(html).not.toContain("%%urlCancel%%");
  });
});
