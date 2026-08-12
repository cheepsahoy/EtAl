import {useEffect, useMemo, useState} from 'react'
import {Button, CheckIcon, Group, Menu, NumberInput, Paper, Stack, Text} from '@mantine/core'
import useNetworkGraphContext from '../../hooks/useNetworkGraphContext'
import ConversationResultsPage from './ConversationResultsPage'

const PAGE_SIZE = 10
const DEFAULT_SORT_OPTION = 'citations-incoming-decreasing'
const collator = new Intl.Collator(undefined, {numeric: true, sensitivity: 'base'})

const sortOptions = {
    'alphabetical-author-ascending': {
        label: 'Alphabetical, Author, A–Z',
        type: 'text',
        direction: 'ascending',
        getValue: firstAuthorSurname,
    },
    'alphabetical-author-descending': {
        label: 'Alphabetical, Author, Z–A',
        type: 'text',
        direction: 'descending',
        getValue: firstAuthorSurname,
    },
    'alphabetical-title-ascending': {
        label: 'Alphabetical, Title, A–Z',
        type: 'text',
        direction: 'ascending',
        getValue: work => work.title,
    },
    'alphabetical-title-descending': {
        label: 'Alphabetical, Title, Z–A',
        type: 'text',
        direction: 'descending',
        getValue: work => work.title,
    },
    'citations-incoming-increasing': {
        label: 'Citations, Incoming, Increasing',
        type: 'number',
        direction: 'ascending',
        getValue: work => work.centrality_score,
    },
    [DEFAULT_SORT_OPTION]: {
        label: 'Citations, Incoming, Decreasing',
        type: 'number',
        direction: 'descending',
        getValue: work => work.centrality_score,
    },
    'citations-outgoing-increasing': {
        label: 'Citations, Outgoing, Increasing',
        type: 'number',
        direction: 'ascending',
        getValue: work => work.oracle_score,
    },
    'citations-outgoing-decreasing': {
        label: 'Citations, Outgoing, Decreasing',
        type: 'number',
        direction: 'descending',
        getValue: work => work.oracle_score,
    },
}

function firstAuthorSurname(work) {
    const firstAuthor = Object.keys(work.authors ?? {})[0]?.trim() ?? ''
    return firstAuthor.split(/\s+/).at(-1) ?? ''
}

function compareText(left, right, direction) {
    const leftValue = String(left ?? '').trim()
    const rightValue = String(right ?? '').trim()
    if (!leftValue && rightValue) return 1
    if (leftValue && !rightValue) return -1

    const result = collator.compare(leftValue, rightValue)
    return direction === 'ascending' ? result : -result
}

function compareNumbers(left, right, direction) {
    const leftValue = Number.isFinite(left) ? left : null
    const rightValue = Number.isFinite(right) ? right : null
    if (leftValue === null && rightValue !== null) return 1
    if (leftValue !== null && rightValue === null) return -1
    if (leftValue === rightValue) return 0

    return direction === 'ascending' ? leftValue - rightValue : rightValue - leftValue
}

function sortConversationWorks(works, sortOption) {
    const option = sortOptions[sortOption]

    return [...works].sort((left, right) => {
        const primaryResult =
            option.type === 'text'
                ? compareText(option.getValue(left), option.getValue(right), option.direction)
                : compareNumbers(option.getValue(left), option.getValue(right), option.direction)
        if (primaryResult !== 0) return primaryResult

        const titleResult = compareText(left.title, right.title, 'ascending')
        return titleResult !== 0 ? titleResult : collator.compare(left.id, right.id)
    })
}

function SortMenuItem({option, activeOption, onSelect, children}) {
    const isActive = option === activeOption

    return (
        <Menu.Item
            color={isActive ? 'milkyPurple' : undefined}
            rightSection={isActive ? <CheckIcon size={12} /> : null}
            onClick={() => onSelect(option)}>
            {children}
        </Menu.Item>
    )
}

function ConversationSortMenu({sortOption, setSortOption}) {
    return (
        <Menu shadow="md" position="bottom-end" withinPortal>
            <Menu.Target>
                <Button
                    color="milkyPurple"
                    variant="light"
                    size="xs"
                    aria-label={`Sort by ${sortOptions[sortOption].label}`}>
                    Sort by
                </Button>
            </Menu.Target>
            <Menu.Dropdown>
                <Menu.Sub>
                    <Menu.Sub.Target>
                        <Menu.Sub.Item>Alphabetical</Menu.Sub.Item>
                    </Menu.Sub.Target>
                    <Menu.Sub.Dropdown>
                        <Menu.Sub>
                            <Menu.Sub.Target>
                                <Menu.Sub.Item>Author</Menu.Sub.Item>
                            </Menu.Sub.Target>
                            <Menu.Sub.Dropdown>
                                <SortMenuItem
                                    option="alphabetical-author-ascending"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    A–Z
                                </SortMenuItem>
                                <SortMenuItem
                                    option="alphabetical-author-descending"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    Z–A
                                </SortMenuItem>
                            </Menu.Sub.Dropdown>
                        </Menu.Sub>
                        <Menu.Sub>
                            <Menu.Sub.Target>
                                <Menu.Sub.Item>Title</Menu.Sub.Item>
                            </Menu.Sub.Target>
                            <Menu.Sub.Dropdown>
                                <SortMenuItem
                                    option="alphabetical-title-ascending"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    A–Z
                                </SortMenuItem>
                                <SortMenuItem
                                    option="alphabetical-title-descending"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    Z–A
                                </SortMenuItem>
                            </Menu.Sub.Dropdown>
                        </Menu.Sub>
                    </Menu.Sub.Dropdown>
                </Menu.Sub>
                <Menu.Sub>
                    <Menu.Sub.Target>
                        <Menu.Sub.Item>Citations</Menu.Sub.Item>
                    </Menu.Sub.Target>
                    <Menu.Sub.Dropdown>
                        <Menu.Sub>
                            <Menu.Sub.Target>
                                <Menu.Sub.Item>Incoming</Menu.Sub.Item>
                            </Menu.Sub.Target>
                            <Menu.Sub.Dropdown>
                                <SortMenuItem
                                    option="citations-incoming-increasing"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    Increasing
                                </SortMenuItem>
                                <SortMenuItem
                                    option="citations-incoming-decreasing"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    Decreasing
                                </SortMenuItem>
                            </Menu.Sub.Dropdown>
                        </Menu.Sub>
                        <Menu.Sub>
                            <Menu.Sub.Target>
                                <Menu.Sub.Item>Outgoing</Menu.Sub.Item>
                            </Menu.Sub.Target>
                            <Menu.Sub.Dropdown>
                                <SortMenuItem
                                    option="citations-outgoing-increasing"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    Increasing
                                </SortMenuItem>
                                <SortMenuItem
                                    option="citations-outgoing-decreasing"
                                    activeOption={sortOption}
                                    onSelect={setSortOption}>
                                    Decreasing
                                </SortMenuItem>
                            </Menu.Sub.Dropdown>
                        </Menu.Sub>
                    </Menu.Sub.Dropdown>
                </Menu.Sub>
            </Menu.Dropdown>
        </Menu>
    )
}

function ConversationMenu({onPageForward}) {
    const [pageNumber, setPageNumber] = useState(0)
    const [pageInput, setPageInput] = useState('1')
    const [sortOption, setSortOption] = useState(DEFAULT_SORT_OPTION)
    const {data, graphMode, setHoveredNodeId} = useNetworkGraphContext()
    const sortedWorks = useMemo(
        () => sortConversationWorks(data?.sorted_citation_conversation ?? [], sortOption),
        [data, sortOption],
    )
    const pageCount = Math.max(1, Math.ceil(sortedWorks.length / PAGE_SIZE))
    const clampedPageNumber = Math.min(pageNumber, pageCount - 1)
    const pageStart = clampedPageNumber * PAGE_SIZE
    const pageWorks = sortedWorks.slice(pageStart, pageStart + PAGE_SIZE)
    const relevantPage =
        clampedPageNumber === pageCount - 1 ? [...pageWorks, {data: 'End of results'}] : pageWorks

    useEffect(() => {
        setPageNumber(0)
        setPageInput('1')
        setSortOption(DEFAULT_SORT_OPTION)
    }, [data])

    useEffect(() => {
        setPageNumber(current => Math.min(current, pageCount - 1))
    }, [pageCount])

    useEffect(() => {
        setPageInput(String(clampedPageNumber + 1))
    }, [clampedPageNumber])

    useEffect(() => {
        setHoveredNodeId(null)
    }, [data, graphMode, pageNumber, setHoveredNodeId, sortOption])

    function commitPageInput() {
        const requestedPage = Number.parseInt(pageInput, 10)
        const nextPageNumber = Number.isFinite(requestedPage)
            ? Math.min(Math.max(requestedPage, 1), pageCount) - 1
            : clampedPageNumber

        setPageNumber(nextPageNumber)
        setPageInput(String(nextPageNumber + 1))
        if (nextPageNumber !== clampedPageNumber) onPageForward?.()
    }

    return (
        <Paper component="section" p="md" radius="md" withBorder>
            <Group justify="space-between" align="flex-start" mb="sm" wrap="nowrap">
                <Group gap="xs" wrap="nowrap">
                    <Text fw={700} size="sm">
                        Page
                    </Text>
                    <NumberInput
                        value={pageInput}
                        onChange={value => setPageInput(String(value))}
                        onBlur={commitPageInput}
                        onKeyDown={event => {
                            if (event.key === 'Enter') event.currentTarget.blur()
                        }}
                        min={1}
                        max={pageCount}
                        allowDecimal={false}
                        allowNegative={false}
                        clampBehavior="none"
                        hideControls
                        size="xs"
                        w={52}
                        aria-label={`Current page, 1 through ${pageCount}`}
                        styles={{input: {textAlign: 'center', fontWeight: 700}}}
                    />
                    <Text fw={700} size="sm">
                        of {pageCount}
                    </Text>
                </Group>
                <Stack gap={2} align="flex-end" style={{minWidth: 0}}>
                    <ConversationSortMenu sortOption={sortOption} setSortOption={setSortOption} />
                    <Text size="xs" c="dimmed" ta="right">
                        {sortOptions[sortOption].label}
                    </Text>
                </Stack>
            </Group>
            <ConversationResultsPage
                pageNumber={clampedPageNumber}
                pageCount={pageCount}
                setPageNumber={setPageNumber}
                articles={relevantPage}
                scoreMode={graphMode}
                onPageForward={onPageForward}
            />
        </Paper>
    )
}

export default ConversationMenu
