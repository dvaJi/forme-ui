import { Copy, RotateCcw, Sparkles } from "lucide-react";

import { Button } from "../button/button";
import {
  Message,
  MessageAvatar,
  MessageBubble,
  MessageCollapsible,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
  MessageMarker,
  MessageTyping,
} from "./message";

export function MessageDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <MessageMarker>Today</MessageMarker>

      <MessageGroup>
        <Message from="user">
          <MessageContent>
            <MessageBubble>Can the invoice table sort by amount?</MessageBubble>
          </MessageContent>
        </Message>
        <Message from="user">
          <MessageContent>
            <MessageBubble>And keep the sort when I page through.</MessageBubble>
            <MessageHeader>9:41</MessageHeader>
          </MessageContent>
        </Message>
      </MessageGroup>

      <Message from="assistant">
        <MessageAvatar>
          <Sparkles />
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>
            <span className="text-foreground">Forme</span> · Forge 1
          </MessageHeader>
          <MessageBubble>
            <MessageCollapsible lines={3}>
              <p>
                Yes. Give the column a <code>sortValue</code> and the header becomes a button that
                cycles ascending, descending and off.
              </p>
              <p>
                The sort lives above the pagination, so paging slices the sorted rows rather than
                sorting each page on its own. That is what keeps the order stable as you move
                through it, and why the page count never changes when you sort.
              </p>
              <p>
                If the table is server-paginated, pass the sort to your query instead and render the
                rows you get back in order.
              </p>
            </MessageCollapsible>
          </MessageBubble>
          <MessageFooter>
            <Button variant="ghost" size="xs" iconOnly leadingIcon={Copy} aria-label="Copy" />
            <Button
              variant="ghost"
              size="xs"
              iconOnly
              leadingIcon={RotateCcw}
              aria-label="Regenerate"
            />
          </MessageFooter>
        </MessageContent>
      </Message>

      <MessageMarker>Switched to Forge 1 Fast</MessageMarker>

      <Message from="user">
        <MessageContent>
          <MessageBubble>Export it as CSV too?</MessageBubble>
        </MessageContent>
      </Message>

      <Message from="assistant">
        <MessageAvatar>
          <Sparkles />
        </MessageAvatar>
        <MessageContent>
          <MessageBubble variant="danger">
            The export tool timed out after 30 seconds. Nothing was written.
          </MessageBubble>
          <MessageBubble variant="soft">
            <MessageTyping />
          </MessageBubble>
        </MessageContent>
      </Message>
    </div>
  );
}
