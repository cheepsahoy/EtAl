import {Button, Group, HoverCard, Stack, Table, Text, Title, UnstyledButton} from '@mantine/core'
import useNetworkGraphContext from '../../hooks/useNetworkGraphContext'

function lastNameExtractor(string) {
    const regex = /\b(\w+)$/
    const match = string.match(regex)
    if (match) {
        return match[1]
    } else {
        return null
    }
}

function finalAuthorName(authorArray) {
    if (authorArray.length === 0) {
        return 'Unknown author'
    }

    const authorNames = []
    if (authorArray.length > 3) {
        authorNames.push(lastNameExtractor(authorArray[0]))
        authorNames.push(' et al.')
    } else if (authorArray.length !== 1) {
        const finalNamePosition = authorArray.length - 1
        for (let i = 0; i < authorArray.length; i++) {
            if (i === finalNamePosition) {
                authorNames.push('and ')
                authorNames.push(authorArray[i])
            } else {
                authorNames.push(authorArray[i])
                authorNames.push(', ')
            }
        }
    } else {
        authorNames.push(authorArray[0])
    }
    const finalName = authorNames.join('')
    return finalName
}

function publicationYear(publicationDate) {
    const year = String(publicationDate ?? '').match(/\b\d{4}\b/)
    return year?.[0] ?? 'Year unavailable'
}

function detailValue(value, fallback) {
    return value && value !== 'No DOI on record' ? value : fallback
}

function ExtendedCitationDetails({data, scoreMode}) {
    const {setArticle} = useNetworkGraphContext()
    const uniqueID = data.id
    const title = data.title
    const publicationDate = data.pub_date
    const authorArray = Object.keys(data.authors)
    const finalName = finalAuthorName(authorArray)
    const fullAuthorList = authorArray.length > 0 ? authorArray.join(', ') : 'No authors on record'
    const year = publicationYear(publicationDate)
    const accentColor = scoreMode === 'oracle' ? 'oracleGreen.5' : 'amberPulse.5'
    const citationDetails = [
        ['Source', detailValue(data.source, 'No primary source on record')],
        ['DOI', detailValue(data.doi, 'No DOI on record')],
    ]

    return (
        <Text size="sm" style={{flex: 1, minWidth: 0}}>
            <HoverCard
                width={340}
                shadow="md"
                position="left-start"
                openDelay={250}
                closeDelay={100}
                withinPortal>
                <HoverCard.Target>
                    <UnstyledButton
                        aria-label={`View extended citation details for ${title}`}
                        style={{display: 'inline', textAlign: 'left'}}>
                        <Text component="span" inherit c={accentColor} fw={600} td="underline">{title}</Text>
                    </UnstyledButton>
                </HoverCard.Target>
                <HoverCard.Dropdown className="extendedCitationDetails">
                    <Stack gap="xs">
                        <Text c="milkyPurple.4" fw={700} size="xs" tt="uppercase">
                            Extended Citation Details
                        </Text>
                        <Title order={2} size="sm">
                            {detailValue(title, 'No title on record')}
                        </Title>
                        <Text size="xs" c="dimmed">
                            {fullAuthorList} * {year}
                        </Text>
                        <Text size="xs" c="dimmed">
                            Citing{' '}
                            <Text component="span" inherit c="oracleGreen.5" fw={700}>
                                {data.oracle_score.toLocaleString()}
                            </Text>{' '}
                            {' * '} Cited by{' '}
                            <Text component="span" inherit c="amberPulse.4" fw={700}>
                                {data.centrality_score.toLocaleString()}
                            </Text>
                        </Text>
                        <Table layout="fixed" withRowBorders={false} horizontalSpacing={0} verticalSpacing="xs">
                            <Table.Tbody>
                                {citationDetails.map(([label, value]) => (
                                    <Table.Tr key={label}>
                                        <Table.Th w={82} fz="xs" style={{verticalAlign: 'top'}}>
                                            {label}
                                        </Table.Th>
                                        <Table.Td fz="xs" style={{overflowWrap: 'anywhere'}}>
                                            {value}
                                        </Table.Td>
                                    </Table.Tr>
                                ))}
                            </Table.Tbody>
                        </Table>
                        <Group gap="xs" justify="center">
                            <Button size="xs" variant="light" onClick={() => setArticle(uniqueID)}>
                                Select article
                            </Button>
                            <Button
                                component="a"
                                size="xs"
                                variant="light"
                                href={`https://openalex.org/${uniqueID}`}
                                target="_blank"
                                rel="noreferrer">
                                OpenAlex ↗
                            </Button>
                        </Group>
                    </Stack>
                </HoverCard.Dropdown>
            </HoverCard>
            {' '}{finalName} ({year}).
        </Text>
    )
}

export default ExtendedCitationDetails
