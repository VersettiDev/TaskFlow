import React from "react";

interface TaskFlowLogoProps {
  className?: string;
}

export function TaskFlowLogo({ className = "w-6 h-6" }: TaskFlowLogoProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TaskFlow"
    >
      {/* Marca geométrica de quatro módulos conectados */}
      <rect x="10.5" y="2.5" width="7" height="7" rx="2.5" fill="#F1F2F6" />
      <rect x="10.5" y="18.5" width="7" height="7" rx="2.5" fill="#F1F2F6" />
      <rect x="2.5" y="10.5" width="7" height="7" rx="2.5" fill="#F1F2F6" />
      <rect x="18.5" y="10.5" width="7" height="7" rx="2.5" fill="#F1F2F6" />
      <rect x="10.5" y="10.5" width="7" height="7" rx="2" fill="#D5D7E0" />
    </svg>
  );
}

interface ProjectSymbolProps {
  className?: string;
}

export function ProjectSymbol({ className = "w-3.5 h-3.5" }: ProjectSymbolProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 2.2C8.9 2.2 9.4 2.8 9.4 3.7V5.4C9.4 5.9 9.8 6.3 10.3 6.3H12C12.9 6.3 13.5 6.8 13.5 7.7C13.5 8.6 12.9 9.1 12 9.1H10.3C9.8 9.1 9.4 9.5 9.4 10V11.7C9.4 12.6 8.9 13.2 8 13.2C7.1 13.2 6.6 12.6 6.6 11.7V10C6.6 9.5 6.2 9.1 5.7 9.1H4C3.1 9.1 2.5 8.6 2.5 7.7C2.5 6.8 3.1 6.3 4 6.3H5.7C6.2 6.3 6.6 5.9 6.6 5.4V3.7C6.6 2.8 7.1 2.2 8 2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
