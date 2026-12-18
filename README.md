# ST Lab: Director’s Note

Small per-chat UI for SillyTavern 1.19’s native Author’s Note. It adds a
keyboard-accessible button beside the exact existing Quick Reply labeled
“Reading ↔ Visual Novel” in the inline bar or visible popout. If the Quick
Reply is absent the shortcut does not mount. It does not create or change
Quick Replies. The control reads the native field; no separate note records,
prompt content, drafts, logging, extension dependencies, API keys or story
assets are stored. Draft text exists only in the currently open dialog and
is discarded on Cancel, Escape, or changing chats. Native note settings
remain authoritative. Clear sends a genuine empty native input event.

Open the shortcut to view the active chat’s note. Type then Save to set it;
a non-empty save sets the **current chat’s** native interval to 1, without
altering placement, depth, role or global defaults. Clear leaves the current
interval unchanged and leaves no note text. Plain language guidance can stay
in prompt until you clear it; no automatic expiry or next-turn-only guarantee.
It is temporary direction, not world canon, and can affect future
regenerations. It does not alter existing story messages. The indicator
reflects the chat note only: Active on interval 1, Scheduled on interval
above 1, Paused for a populated note with interval 0. Character-specific
Author’s Note overrides and native eligibility rules can affect what reaches
the Narrator; the indicator does not claim to verify the final prompt.

## Install and undo independently

Use a code-only Git repository containing this directory’s source, manifest,
style and README, with an immutable reviewed release tag. In a disposable
account/profile first, choose Extensions → Install extension → Install just
for me and enter that URL and tag. Refresh if necessary. Confirm the existing
view shortcut is present, then test Director’s Note on a blank disposable
chat. The native editor is under the app’s own Author’s Note control if the
shortcut is not available. Disable or uninstall this extension and reload
to remove its interface; intentionally saved native notes remain until
cleared via the native editor. No restore or reinstall of other extensions
is required. The extension never dispatches a generation request.
