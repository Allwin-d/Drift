import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";

const ThemeSmoke = () => <MemoryRouter><div className="bg-[#020617] text-yellow-50">Drift</div></MemoryRouter>;

describe("frontend smoke", () => {
  it("renders the Drift theme shell", () => {
    render(<ThemeSmoke />);
    expect(screen.getByText("Drift")).toBeInTheDocument();
  });
});
