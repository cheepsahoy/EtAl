import {ActionIcon, Drawer, Group, Text, Tooltip} from '@mantine/core'
import {Lightbulb, Pin, X} from 'lucide-react'
import {useEffect, useRef} from 'react'
import useWorkspaceContext from '../../hooks/useWorkspaceContext'
import ConversationMenu from './ConversationMenu'

function CitationExplorerDrawer() {
    const drawerRootRef = useRef(null)
    const {isCitationMenuOpen, pinnedActions, closeAction, toggleActionPin, setCitationMenuWidth} =
        useWorkspaceContext()

    useEffect(() => {
        if (!isCitationMenuOpen) return undefined

        const drawer = drawerRootRef.current?.querySelector('.citationDrawer')
        if (!drawer) return undefined

        function reportWidth() {
            setCitationMenuWidth(drawer.getBoundingClientRect().width)
        }

        reportWidth()
        const observer = new ResizeObserver(reportWidth)
        observer.observe(drawer)
        return () => observer.disconnect()
    }, [isCitationMenuOpen, setCitationMenuWidth])

    function scrollDrawerToTop() {
        window.requestAnimationFrame(() => {
            drawerRootRef.current?.querySelector('.citationDrawer')?.scrollTo({top: 0})
        })
    }

    return (
        <Drawer
            ref={drawerRootRef}
            opened={isCitationMenuOpen}
            onClose={() => closeAction('explore')}
            position="right"
            size="min(440px, 88vw)"
            padding="lg"
            withOverlay={false}
            trapFocus={false}
            lockScroll={false}
            returnFocus={false}
            closeOnClickOutside={false}
            withCloseButton={false}
            classNames={{
                content: 'citationDrawer',
                header: 'citationDrawerHeader',
                title: 'citationDrawerTitle',
                body: 'citationDrawerBody',
            }}
            title={
                <Group justify="space-between" wrap="nowrap" w="100%">
                    <Group gap={4} wrap="nowrap">
                        <Text c="milkyPurple.4" fw={700} size="xs" tt="uppercase">
                            Explore the Citation Graph
                        </Text>
                        <Tooltip
                            label="Tip: Try switching between 'Citation' and 'Oracle' mode in the legend."
                            multiline
                            w={240}
                            withArrow>
                            <ActionIcon
                                size="sm"
                                variant="subtle"
                                color="amberPulse"
                                aria-label="Tip for exploring the citation graph">
                                <Lightbulb size={14} />
                            </ActionIcon>
                        </Tooltip>
                    </Group>
                    <Group gap={2} wrap="nowrap">
                        <Tooltip label={pinnedActions.explore ? 'Unpin explore tab' : 'Pin explore tab'}>
                            <ActionIcon
                                size="sm"
                                variant={pinnedActions.explore ? 'light' : 'subtle'}
                                aria-label={pinnedActions.explore ? 'Unpin explore tab' : 'Pin explore tab'}
                                aria-pressed={pinnedActions.explore}
                                onClick={() => toggleActionPin('explore')}>
                                <Pin size={14} fill={pinnedActions.explore ? 'currentColor' : 'none'} />
                            </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Close explore tab">
                            <ActionIcon
                                size="sm"
                                variant="subtle"
                                aria-label="Close explore tab"
                                onClick={() => closeAction('explore')}>
                                <X size={15} />
                            </ActionIcon>
                        </Tooltip>
                    </Group>
                </Group>
            }>
            <ConversationMenu onPageForward={scrollDrawerToTop} />
        </Drawer>
    )
}

export default CitationExplorerDrawer
