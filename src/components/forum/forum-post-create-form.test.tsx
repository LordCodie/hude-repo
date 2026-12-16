import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

import { ForumPostCreateForm } from "./forum-post-create-form";

describe("ForumPostCreateForm", () => {
  it("renders validated title and content fields with optional problem linking", () => {
    const html = renderToStaticMarkup(
      <ForumPostCreateForm
        problems={[
          {
            id: "problem-id",
            title: "Add two numbers",
            difficulty: "EASY",
          },
        ]}
      />,
    );

    expect(html).toContain('id="title"');
    expect(html).toContain('minLength="3"');
    expect(html).toContain('id="content"');
    expect(html).toContain("General discussion");
    expect(html).toContain("Add two numbers · Easy");
    expect(html).toContain("Create post");
  });
});
