import React from 'react'

const IconBuilding = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M6 21V19H8V12.55C8 12.46 8.04 12.37 8.11 12.3C8.18 12.23 8.27 12.19 8.36 12.19H15.64C15.73 12.19 15.82 12.23 15.89 12.3C15.96 12.37 16 12.46 16 12.55V19H18V21H6Z"
      fill="currentColor"
    />
    <path d="M18 6H16V8H18V6Z" fill="currentColor" />
    <path d="M8 6H16V8H8V6Z" fill="currentColor" />
    <path d="M6 10H8V12H6V10Z" fill="currentColor" />
    <path d="M10 10H12V12H10V10Z" fill="currentColor" />
    <path d="M14 10H16V12H14V10Z" fill="currentColor" />
    <path d="M6 2V10H18V2C18 2 6 2 6 2ZM16 8H8V4H16V8Z" fill="currentColor" />
  </svg>
)

export default IconBuilding
