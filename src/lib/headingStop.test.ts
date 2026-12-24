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
    expect(headingStop("Field guide", "en")).toBe("Field guide.");
    expect(headingStop("फ़ील्ड गाइड", "hi")).toBe("फ़ील्ड गाइड।");
    expect(headingStop("フィールドガイド", "ja")).toBe("フィールドガイド。");
    expect(headingStop("现场指南", "zh")).toBe("现场指南。");
    expect(headingStop("دليل ميداني", "ar")).toBe("دليل ميداني.");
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
