import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  useCallback,
} from 'react'
import { createPortal } from 'react-dom'
import { usePopper } from 'react-popper'

const Dropdown = (props: any, forwardedRef: any) => {
  const [visibility, setVisibility] = useState<boolean>(false)

  const [referenceElement, setReferenceElement] = useState<any>(null)
  const [popperElement, setPopperElement] = useState<any>(null)

  const { styles, attributes, update } = usePopper(
    referenceElement,
    popperElement,
    {
      placement: props.placement || 'bottom-end',
      strategy: 'fixed',
      modifiers: [
        {
          name: 'offset',
          options: {
            offset: props.offset || [0, 8],
          },
        },
        {
          name: 'preventOverflow',
          options: {
            padding: 8,
          },
        },
        {
          name: 'flip',
          options: {
            fallbackPlacements: ['bottom-start', 'top-end', 'top-start'],
          },
        },
      ],
    }
  )

  const handleDocumentClick = useCallback(
    (event: any) => {
      if (
        (referenceElement && referenceElement.contains(event.target)) ||
        (popperElement && popperElement.contains(event.target))
      ) {
        return
      }

      setVisibility(false)
    },
    [referenceElement, popperElement]
  )

  useEffect(() => {
    if (visibility) {
      document.addEventListener('mousedown', handleDocumentClick)
      if (update) update()
    } else {
      document.removeEventListener('mousedown', handleDocumentClick)
    }
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick)
    }
  }, [visibility, handleDocumentClick, update])

  useImperativeHandle(forwardedRef, () => ({
    close() {
      setVisibility(false)
    },
  }))

  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  const dropdownContent = (
    <div
      ref={setPopperElement}
      style={{
        ...styles.popper,
        visibility: visibility ? 'visible' : 'hidden',
        pointerEvents: visibility ? 'auto' : 'none',
        zIndex: 9999,
      }}
      {...attributes.popper}
    >
      {visibility && (
        <div onClick={() => setVisibility(false)}>{props.children}</div>
      )}
    </div>
  )

  const portalElement = mounted
    ? document.getElementById('popper-portal')
    : null

  return (
    <>
      <button
        ref={setReferenceElement}
        type="button"
        className={props.btnClassName}
        onClick={(e) => {
          e.stopPropagation()
          setVisibility(!visibility)
        }}
      >
        {props.button}
      </button>

      {mounted && portalElement
        ? createPortal(dropdownContent, portalElement)
        : mounted
          ? dropdownContent
          : null}
    </>
  )
}

export default forwardRef(Dropdown)
