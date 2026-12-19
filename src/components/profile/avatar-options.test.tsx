import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { AvatarOptions } from "./avatar-options";
import { AVATAR_OPTIONS, getAvatar } from "@/lib/profile/avatars";

describe("AvatarOptions", () => {
  it("shows every image shipped in the public avatar collection", () => {
    const html = renderToStaticMarkup(
      <form>
        <AvatarOptions selectedAvatarKey="panda" />
      </form>,
    );

    for (const avatar of AVATAR_OPTIONS) {
      expect(html).toContain(`value="${avatar.key}"`);
      expect(html).toContain(avatar.label);
      expect(
        existsSync(join(process.cwd(), "public", avatar.src.slice(1))),
      ).toBe(true);
    }

    expect(html).toContain('name="avatarKey" checked="" value="panda"');
  });

  it("resolves only known avatar keys to public image paths", () => {
    expect(getAvatar("hacker")?.src).toBe("/avatars/hacker.png");
    expect(getAvatar("student-blue")).toBeUndefined();
  });
});
