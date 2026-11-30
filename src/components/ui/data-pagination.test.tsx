// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DataPagination } from "./data-pagination";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("DataPagination", () => {
  it("renders a labeled one-page control with both directions disabled", () => {
    render(
      <DataPagination
        summary="Page 1 of 1"
        previousLabel="Previous"
        nextLabel="Next"
        page={1}
        hasNextPage={false}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Page 1 of 1" })).toBeTruthy();
    expect(screen.getByText("Page 1 of 1").getAttribute("aria-current")).toBe("page");
    expect(
      screen.getByRole("button", { name: "Previous" }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Next" }).hasAttribute("disabled"),
    ).toBe(true);
  });

  it("invokes bounded previous and next navigation", () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    render(
      <DataPagination
        summary="Page 2 of 3"
        previousLabel="Previous"
        nextLabel="Next"
        page={2}
        hasNextPage
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
