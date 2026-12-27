import type { ComponentProps } from "react";

const VARIANTS = {
  paper: "bg-paper font-bold",
  plaster: "bg-plaster font-semibold",
};

interface ButtonProps extends Omit<ComponentProps<"button">, "className"> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ variant = "paper", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-11 cursor-pointer touch-manipulation rounded-[14px] border-3 border-edge px-3.5 whitespace-nowrap shadow-hard active:translate-y-1 active:shadow-none md:px-4.5 ${VARIANTS[variant]}`}
      {...props}
    />
  );
}
