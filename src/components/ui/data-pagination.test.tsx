// @vitest-environment jsdom

import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DataPagination, getBoundedPageItems } from "./data-pagination";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("DataPagination", () => {
  it("renders a labeled one-page control with the current page and directions disabled", () => {
    render(
      <DataPagination
        summary="Page 1 of 1"
        previousLabel="Previous"
        nextLabel="Next"
        page={1}
        totalPages={1}
        hasNextPage={false}
        onPrevious={vi.fn()}
        onNext={vi.fn()}
      />,
    );

    expect(screen.getByRole("navigation", { name: "Page 1 of 1" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "1" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("button", { name: "Previous" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Next" }).hasAttribute("disabled")).toBe(true);
  });

  it("supports direct numbered navigation and adjacent controls", () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const onPageChange = vi.fn();
    render(
      <DataPagination
        summary="Page 2 of 9"
        previousLabel="Previous"
        nextLabel="Next"
        page={2}
        totalPages={9}
        hasNextPage
        onPrevious={onPrevious}
        onNext={onNext}
        onPageChange={onPageChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("keeps large page counts bounded around the current page", () => {
    expect(getBoundedPageItems(14, 28)).toEqual([
      1,
      "start-ellipsis",
      13,
      14,
      15,
      "end-ellipsis",
      28,
    ]);
    expect(getBoundedPageItems(1, 28).length).toBeLessThanOrEqual(7);
  });
});
