import { showPayPage } from "../useCases/showPayPage";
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

    // Verify all six payment links exist with the correct attributes.
    for (const { method, status, text } of paymentLinks) {
      const linkPattern = new RegExp(
        `<a\\b(?=[^>]*\\bdata-payment-method="${method}")` +
          `(?=[^>]*\\bdata-payment-status="${status}")` +
          `(?=[^>]*\\bhref="${urlSuccess}")` +
          `[^>]*>\\s*${text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*</a>`,
      );

      expect(html).toMatch(linkPattern);
    }

    // Verify the cancel link.
    expect(html).toContain(`href="${urlCancel}"`);
    expect(html).toContain("Cancel Payment");

    // Verify that the template placeholders were replaced.
    expect(html).not.toContain("%%urlSuccess%%");
    expect(html).not.toContain("%%urlCancel%%");

    // Verify the expected payment links.
    expect((html.match(/data-payment-method="/g) ?? []).length).toBe(6);
  });
});
