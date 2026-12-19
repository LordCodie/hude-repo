import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/onboarding/actions", () => ({
  completeOnboardingAction: vi.fn(),
}));

import { OnboardingForm } from "./onboarding-form";

describe("OnboardingForm", () => {
  it("offers every provided avatar during initial profile setup", () => {
    const html = renderToStaticMarkup(<OnboardingForm />);

    expect(html).toContain("Choose from the available HuDe avatars.");
    expect(html).toContain("Rosebank");
    expect(html).toContain("Central Johannesburg Campus");
    expect(html).toContain("Ekhuruleni TVET Campus");
    expect(html).toContain("Other");
    expect(html).toContain('name="campus" required=""');
    expect(html).toContain('name="linkedinUrl"');
    expect(html).toContain("LinkedIn profile URL (optional)");
    expect(html).toContain('name="interestingFact"');
    expect(html).toContain("One interesting fact about you (optional)");
    for (const avatar of [
      "bear",
      "cat",
      "hacker",
      "meerkat",
      "panda-bear",
      "panda",
      "rabbit",
    ]) {
      expect(html).toContain(`%2Favatars%2F${avatar}.png`);
      expect(html).toContain(`value="${avatar}"`);
    }
  });
});
