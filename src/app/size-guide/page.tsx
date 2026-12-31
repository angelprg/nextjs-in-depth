import type { Metadata } from "next";
import { SizeFinder } from "@/catalog/size-guide/size-finder";
import { sizes } from "@/catalog/size-guide/sizes";
import { Tab, TabList, TabPanel, Tabs } from "@/shared/ui/tabs";

export const metadata: Metadata = {
  title: "Size guide",
};

export default function SizeGuidePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Size guide</h1>
      <div className="mt-8">
        <Tabs initial="finder">
          <TabList label="Size guide">
            <Tab value="finder">Find your size</Tab>
            <Tab value="measure">How to measure</Tab>
            <Tab value="table">All sizes</Tab>
          </TabList>
          <TabPanel value="finder">
            <div className="max-w-60">
              <SizeFinder sizes={sizes} />
            </div>
          </TabPanel>
          <TabPanel value="measure">
            <ol className="list-inside list-decimal space-y-2">
              <li>Wear a thin shirt, or none.</li>
              <li>Put the tape around the widest part of your chest, and keep it level.</li>
              <li>Breathe out, and read the number without pulling.</li>
            </ol>
          </TabPanel>
          <TabPanel value="table">
            <table className="w-full max-w-md text-left">
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2">
                    Size
                  </th>
                  <th scope="col" className="py-2">
                    Chest
                  </th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((size) => (
                  <tr key={size.name} className="border-t border-line">
                    <th scope="row" className="py-3 font-medium">
                      {size.name}
                    </th>
                    <td className="py-3 tabular-nums">
                      {size.from} to {size.to} cm
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TabPanel>
        </Tabs>
      </div>
    </>
  );
}
