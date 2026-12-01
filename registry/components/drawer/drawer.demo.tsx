"use client";

import { useState } from "react";

import { Button } from "../button/button";
import { Slider } from "../slider/slider";
import { Switch } from "../switch/switch";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

export function DrawerDemo() {
  const [open, setOpen] = useState(false);

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>
        <Button variant="secondary">Filters</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filter listings</DrawerTitle>
          <DrawerDescription>Drag the sheet down, or press Esc, to close it.</DrawerDescription>
        </DrawerHeader>
        <DrawerBody className="flex flex-col gap-6">
          <Slider
            label="Price per night"
            defaultValue={[80, 240]}
            min={0}
            max={500}
            step={5}
            format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
            thumbLabels={["Minimum price", "Maximum price"]}
          />
          <div className="flex flex-col gap-3">
            <Switch label="Free cancellation" defaultChecked />
            <Switch label="Self check-in" />
            <Switch label="Pets allowed" />
          </div>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="secondary">Reset</Button>
          </DrawerClose>
          <Button onClick={() => setOpen(false)}>Show 128 stays</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
