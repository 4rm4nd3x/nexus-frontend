import React from 'react'

const IconChartBar = ({ className = 'w-5 h-5' }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M19 3H5V21H19V3Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M9 17H15V13H9V17Z" fill="currentColor" />
    <path d="M9 11H15V7H9V11Z" fill="currentColor" />
  </svg>
)

export default IconChartBar
