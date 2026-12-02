// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SafeOrderImage } from "./safe-order-image";

describe("SafeOrderImage", () => {
  it("removes a failed image instead of leaving a broken-image marker", () => {
    render(
      <SafeOrderImage
        src="https://cdn.example.invalid/missing.jpg"
        alt="Pizza component"
        width={44}
        height={44}
        className="size-11"
      />,
    );

    fireEvent.error(screen.getByAltText("Pizza component"));
    expect(screen.queryByAltText("Pizza component")).toBeNull();
  });
});
