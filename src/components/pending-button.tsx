import { SpinnerIcon } from "@phosphor-icons/react/dist/ssr";
import type React from "react";
import { cn } from "~/lib/utils";
import { Button } from "./ui/button";

type PendingButtonProps = Omit<
	React.ComponentProps<typeof Button>,
	"children"
> & {
	isPending: boolean;
	children?: React.ReactNode;
};

/**
 * Button that disables itself while `isPending` and shows a spinner —
 * without changing width: the label stays in the layout (invisible) so the
 * button keeps the exact size it had when rendered with text.
 */
export default function PendingButton({
	isPending,
	children,
	disabled,
	className,
	...props
}: PendingButtonProps) {
	return (
		<Button
			className={cn("relative", className)}
			disabled={disabled || isPending}
			{...props}
		>
			<span
				className={cn(
					"flex items-center gap-[inherit]",
					isPending && "invisible",
				)}
			>
				{children}
			</span>
			{isPending && (
				<SpinnerIcon className="absolute top-1/2 left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 animate-spin" />
			)}
		</Button>
	);
}
