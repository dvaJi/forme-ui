import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import { Button } from "../button/button";

export function PopoverDemo() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="secondary">What is this?</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Environments</PopoverTitle>
        <PopoverDescription>
          Previews are built for every branch and kept for seven days before they are removed.
        </PopoverDescription>
        <PopoverClose className="mt-3 inline-block">Got it</PopoverClose>
      </PopoverContent>
    </Popover>
  );
}
