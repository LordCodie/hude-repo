import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ForumPostList } from "./forum-post-list";

describe("ForumPostList", () => {
  it("renders search and linked-problem filters for public browsing", () => {
    const html = renderToStaticMarkup(
      <ForumPostList
        problems={[
          {
            id: "problem-id",
            title: "Add two numbers",
            difficulty: "EASY",
            archived: false,
          },
        ]}
      />,
    );

    expect(html).toContain('id="q"');
    expect(html).toContain("Search titles or post content");
    expect(html).toContain('id="problemId"');
    expect(html).toContain("Add two numbers");
    expect(html).toContain("Loading forum posts");
  });

  it("locks the list to a problem when shown in its problem forum", () => {
    const html = renderToStaticMarkup(
      <ForumPostList
        fixedProblemId="problem-id"
        problems={[
          {
            id: "problem-id",
            title: "Add two numbers",
            difficulty: "EASY",
            archived: false,
          },
        ]}
      />,
    );

    expect(html).not.toContain('id="problemId"');
    expect(html).not.toContain('id="q"');
    expect(html).toContain("Loading forum posts");
  });
});
