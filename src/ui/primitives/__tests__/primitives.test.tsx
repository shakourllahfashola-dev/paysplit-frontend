import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Badge } from "@/ui/primitives/badge";
import { Button } from "@/ui/primitives/button";
import { FieldWrapper, Input } from "@/ui/primitives/input";
import { PrioritySlider } from "@/ui/primitives/priority-slider";
import { EmptyStateCard, ErrorBanner } from "@/ui/primitives/state-feedback";

describe("PaySplit UI design primitives", () => {
  it("renders Button variants, disabled state, and loading aria-busy", () => {
    render(
      <div>
        <Button variant="primary">Run Split Now</Button>
        <Button variant="inactive">Disabled Action</Button>
        <Button isLoading>Saving</Button>
      </div>
    );

    expect(screen.getByRole("button", { name: "Run Split Now" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Disabled Action" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-busy", "true");
  });

  it("renders semantic status Badge pills", () => {
    render(
      <div>
        <Badge variant="success">COMPLETED</Badge>
        <Badge variant="danger">FAILED</Badge>
      </div>
    );

    expect(screen.getByText("COMPLETED")).toBeInTheDocument();
    expect(screen.getByText("FAILED")).toBeInTheDocument();
  });

  it("supports password reveal toggle and accessible error alerts in Input", () => {
    render(
      <FieldWrapper id="pw" label="Password" error="Password is required">
        <Input id="pw" type="password" allowPasswordToggle hasError />
      </FieldWrapper>
    );

    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Password is required");

    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
  });

  it("updates priority value via PrioritySlider", () => {
    const onChange = vi.fn();
    render(<PrioritySlider value={3} onChange={onChange} />);

    expect(screen.getByText("Priority #3")).toBeInTheDocument();
    const slider = screen.getByRole("slider");
    fireEvent.change(slider, { target: { value: "1" } });
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("renders retry action on ErrorBanner and CTA on EmptyStateCard", () => {
    const onRetry = vi.fn();
    render(
      <div>
        <ErrorBanner title="API unreachable" message="Try again" onRetry={onRetry} />
        <EmptyStateCard
          icon={<span aria-hidden="true">!</span>}
          title="No Wallets"
          description="Create one first"
        />
      </div>
    );

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByText("No Wallets")).toBeInTheDocument();
  });
});
