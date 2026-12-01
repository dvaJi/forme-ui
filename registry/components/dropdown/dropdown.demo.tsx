import {
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownGroup,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from "./dropdown";
import { Check, LogOut, Pencil, Trash2, User } from "lucide-react";

export function DropdownDemo() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <Dropdown>
        <DropdownTrigger>Account</DropdownTrigger>
        <DropdownContent>
          <DropdownItem>
            <User aria-hidden className="size-4 text-muted-foreground" />
            Profile
          </DropdownItem>
          <DropdownItem>
            <Pencil aria-hidden className="size-4 text-muted-foreground" />
            Rename
          </DropdownItem>
          <DropdownItem>
            <LogOut aria-hidden className="size-4 text-muted-foreground" />
            Sign out
          </DropdownItem>
        </DropdownContent>
      </Dropdown>

      <Dropdown>
        <DropdownTrigger>Groups and state</DropdownTrigger>
        <DropdownContent>
          <DropdownGroup>
            <DropdownLabel>Visibility</DropdownLabel>
            <DropdownCheckboxItem icon={<Check className="size-3" />} checked>
              Published
            </DropdownCheckboxItem>
            <DropdownCheckboxItem icon={<Check className="size-3" />}>Draft</DropdownCheckboxItem>
          </DropdownGroup>
          <DropdownSeparator />
          <DropdownGroup>
            <DropdownLabel>Danger zone</DropdownLabel>
            <DropdownItem destructive>
              <Trash2 aria-hidden className="size-4" />
              Delete project
            </DropdownItem>
          </DropdownGroup>
        </DropdownContent>
      </Dropdown>
    </div>
  );
}
