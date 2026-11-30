import type { ReactNode } from 'react'
import { Fragment, useEffect, useState } from 'react'
import styled from 'styled-components'
import Icon from 'common/components/Icon'

export type HorizontalAccordionSection = {
  id: string
  title: string
  // Material icon name.
  icon: string
  content: ReactNode
}

type Props = {
  sections: HorizontalAccordionSection[]
  openSection: string
  onOpen: (sectionId: string) => void
}

export const ANIMATION_DURATION_MS = 300

/**
 * Accordion with sections laid out side by side: each section has a vertical header, and only the
 * open section displays its content. When the open section changes, the previous one keeps its
 * content until the end of the animation.
 */
function HorizontalAccordion({ sections, openSection, onOpen }: Props) {
  const [displayedSection, setDisplayedSection] = useState(openSection)
  const [closingSection, setClosingSection] = useState<string | null>(null)

  // Adjust the state during rendering, so the closing section never misses a frame.
  if (openSection !== displayedSection) {
    setClosingSection(displayedSection)
    setDisplayedSection(openSection)
  }

  useEffect(() => {
    if (!closingSection) {
      return
    }

    const timeout = setTimeout(
      () => setClosingSection(null),
      ANIMATION_DURATION_MS
    )

    return () => clearTimeout(timeout)
  }, [closingSection])

  return (
    <Container>
      {sections.map((section, index) => {
        const isOpen = section.id === openSection
        // The header right after the open section separates it from its content.
        const isAfterOpenSection = sections[index - 1]?.id === openSection
        const isClosing = section.id === closingSection
        const panelId = `accordion-panel-${section.id}`

        return (
          <Fragment key={section.id}>
            <Header
              type="button"
              $isAfterOpenSection={isAfterOpenSection}
              // The first header has nothing on its left to cast a shadow on.
              $hasShadow={index > 0}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => onOpen(section.id)}
            >
              <Icon>{section.icon}</Icon>
              <span>{section.title}</span>
            </Header>
            <Panel
              id={panelId}
              role={isOpen ? 'region' : undefined}
              aria-label={isOpen ? section.title : undefined}
              aria-hidden={!isOpen}
              inert={!isOpen}
              $isOpen={isOpen}
            >
              {(isOpen || isClosing) && (
                <PanelContent $sectionsCount={sections.length}>
                  {section.content}
                </PanelContent>
              )}
            </Panel>
          </Fragment>
        )
      })}
    </Container>
  )
}

export default HorizontalAccordion

// Cast on the left of the headers.
const HEADER_SHADOW = '-6px 0 8px -4px rgba(0, 0, 0, 0.4)'

const Container = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  container-type: inline-size;
`
const Header = styled.button<{
  $isAfterOpenSection: boolean
  $hasShadow: boolean
}>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  width: ${(props) => props.theme.layout.itemHeight};
  height: 100%;
  padding: 15px 0 0;
  font-size: 1.2em;
  font-weight: bold;
  color: ${(props) => props.theme.colors.textSecondary};
  background: none;
  border: none;
  // Only the header right after the open section needs a left border: elsewhere the previous
  // header right border already separates them.
  border-left: ${(props) =>
    props.$isAfterOpenSection
      ? `1px solid ${props.theme.colors.separator}`
      : 'none'};
  border-right: 1px solid ${(props) => props.theme.colors.separator};
  // Above the panels so that the shadow is cast on their content.
  position: relative;
  z-index: 1;
  box-shadow: ${(props) => (props.$hasShadow ? HEADER_SHADOW : 'none')};
  cursor: pointer;
  // Borders must not be animated: they would start from the text color.
  transition:
    color 0.15s ease-in-out,
    background-color 0.15s ease-in-out;

  &:hover {
    color: ${(props) => props.theme.colors.textPrimary};
  }

  &[aria-expanded='true'] {
    color: ${(props) => props.theme.colors.textPrimary};
    // Lighter than the separator: halfway between it and the background, in every theme.
    border-right-color: ${(props) =>
      `color-mix(in srgb, ${props.theme.colors.separator} 50%, ${props.theme.colors.background})`};
  }

  // Sideways title reading from bottom to top, the icon stays upright.
  > span {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    white-space: nowrap;
  }
`
const Panel = styled.div<{ $isOpen: boolean }>`
  flex: ${(props) => (props.$isOpen ? 1 : 0)} 1 0;
  min-width: 0;
  height: 100%;
  overflow: hidden;
  transition: flex-grow ${ANIMATION_DURATION_MS}ms ease-in-out;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`
// The content keeps its final width during the animation so it slides instead of reflowing.
const PanelContent = styled.div<{ $sectionsCount: number }>`
  width: calc(
    100cqw - ${(props) => props.$sectionsCount} *
      ${(props) => props.theme.layout.itemHeight}
  );
  height: 100%;
`
