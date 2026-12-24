import { describe, expect, it } from "vitest";
import { headingStop, headingStopMark } from "./headingStop";

describe("heading stops", () => {
  it("adds the locale stop only when the heading has none", () => {
    expect(headingStopMark("en")).toBe(".");
    expect(headingStopMark("es")).toBe(".");
    expect(headingStopMark("pt")).toBe(".");
    expect(headingStopMark("fr")).toBe(".");
    expect(headingStopMark("ar")).toBe(".");
    expect(headingStopMark("hi")).toBe("।");
    expect(headingStopMark("ja")).toBe("。");
    expect(headingStopMark("zh")).toBe("。");
    expect(headingStop("Safety guide", "en")).toBe("Safety guide.");
    expect(headingStop("सुरक्षा गाइड", "hi")).toBe("सुरक्षा गाइड।");
    expect(headingStop("安全ガイド", "ja")).toBe("安全ガイド。");
    expect(headingStop("安全指南", "zh")).toBe("安全指南。");
    expect(headingStop("دليل الأمان", "ar")).toBe("دليل الأمان.");
  });

  it("leaves a heading that already ends with punctuation", () => {
    expect(headingStop("What is crypto?", "en")).toBe("What is crypto?");
    expect(headingStop("What to do if…", "en")).toBe("What to do if…");
    expect(headingStop("See if a wallet key has been shown. Nothing moves.", "en")).toBe(
      "See if a wallet key has been shown. Nothing moves.",
    );
    expect(headingStop("Note:", "en")).toBe("Note:");
    expect(headingStop("メモ：", "ja")).toBe("メモ：");
    expect(headingStop("क्या यह दिखी है?", "hi")).toBe("क्या यह दिखी है?");
    expect(headingStop("هل هذا صحيح؟", "ar")).toBe("هل هذا صحيح؟");
  });
});
