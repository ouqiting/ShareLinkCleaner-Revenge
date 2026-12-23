import { findByProps } from "@vendetta/metro";
import { clipboard } from "@vendetta/metro/common";
import { instead } from "@vendetta/patcher";
import { getAssetIDByName } from "@vendetta/ui/assets";
import { showToast } from "@vendetta/ui/toasts";

import { cleanContent, hasUrl } from "./lib/clean";

const MessageActions = findByProps("sendMessage", "receiveMessage");
const unpatches: (() => boolean)[] = [];

type Orig = (...a: any[]) => any;

function cleanThenCall(message: { content?: string; } | undefined, args: any[], orig: Orig) {
    const content = message?.content;
    if (!content || !hasUrl(content)) return orig(...args);

    return cleanContent(content).then(
        cleaned => {
            message!.content = cleaned;
            return orig(...args);
        },
        error => {
            console.error("[ShareLinkCleaner] Failed to resolve share link", error);
            // The chat input is already cleared on mobile, so keep the original text recoverable
            clipboard.setString(content);
            showToast("分享链接解析失败，已阻止发送（原文已复制）", getAssetIDByName("Small"));
        }
    );
}

export default {
    onLoad() {
        if (!MessageActions) return;

        unpatches.push(
            instead("sendMessage", MessageActions, (args: any[], orig: Orig) => {
                try {
                    return cleanThenCall(args[1], args, orig);
                } catch {
                    return orig(...args);
                }
            })
        );

        if (MessageActions.editMessage) {
            unpatches.push(
                instead("editMessage", MessageActions, (args: any[], orig: Orig) => {
                    try {
                        return cleanThenCall(args[2], args, orig);
                    } catch {
                        return orig(...args);
                    }
                })
            );
        }
    },

    onUnload() {
        while (unpatches.length) {
            try {
                unpatches.pop()?.();
            } catch { }
        }
    }
};
