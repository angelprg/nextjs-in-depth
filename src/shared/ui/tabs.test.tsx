// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "./tabs";

afterEach(cleanup);

const renderTabs = () =>
  render(
    <Tabs initial="write">
      <TabList label="Message">
        <Tab value="write">Write</Tab>
        <Tab value="help">Help</Tab>
        <Tab value="more">More</Tab>
      </TabList>
      <TabPanel value="write">
        <input aria-label="Text" />
      </TabPanel>
      <TabPanel value="help">Be kind.</TabPanel>
      <TabPanel value="more">There is no more.</TabPanel>
    </Tabs>,
  );

const selectedTab = () => screen.getByRole("tab", { selected: true }).textContent;

it("shows only the selected panel, and names it after its tab", async () => {
  renderTabs();
  await userEvent.click(screen.getByRole("tab", { name: "Help" }));

  expect(screen.getByRole("tabpanel", { name: "Help" }).textContent).toBe("Be kind.");
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
});

it("keeps what was written in a hidden panel", async () => {
  renderTabs();
  await userEvent.type(screen.getByLabelText("Text"), "Hello");
  await userEvent.click(screen.getByRole("tab", { name: "Help" }));
  await userEvent.click(screen.getByRole("tab", { name: "Write" }));

  expect(screen.getByLabelText<HTMLInputElement>("Text").value).toBe("Hello");
});

it("can be used with the arrow keys", async () => {
  renderTabs();
  await userEvent.tab();
  expect(selectedTab()).toBe("Write");

  await userEvent.keyboard("{ArrowLeft}");
  expect(selectedTab()).toBe("More");
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(selectedTab()).toBe("Help");
  await userEvent.keyboard("{End}{Home}");
  expect(selectedTab()).toBe("Write");
});

it("explains how to use it", () => {
  // React also writes the error to the console. That is right, and would only confuse here.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  expect(() => render(<Tab value="alone">Alone</Tab>)).toThrow("only work inside of Tabs");
  vi.restoreAllMocks();
});
