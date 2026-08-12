import useNetworkGraphContext from '../../hooks/useNetworkGraphContext'
import {Box, Button, Divider, Group, HoverCard, Stack, Table, Text, UnstyledButton} from '@mantine/core'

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

function MenuInConversationCard({data, scoreMode = 'citations'}) {
    const {setArticle} = useNetworkGraphContext()

    if (data.data) {
        const uniqueID = 'endResults'
        const payload = data.data

        return (
            <Text id={uniqueID} ta="center" size="sm" c="dimmed" py="sm">
                {payload}
            </Text>
        )
    } else {
        const uniqueID = data.id
        const score = scoreMode === 'oracle' ? data.oracle_score : data.centrality_score
        const title = data.title
        const doi = data.doi
        const publicationDate = data.pub_date
        const source = data.source

        const authorArray = Object.keys(data.authors)
        const finalName = finalAuthorName(authorArray)
        const fullAuthorList = authorArray.length > 0 ? authorArray.join(', ') : 'No authors on record'
        const year = publicationYear(publicationDate)
        const accentColor = scoreMode === 'oracle' ? 'oracleGreen.5' : 'amberPulse.5'

        const citationDetails = [
            ['Title', detailValue(title, 'No title on record')],
            ['Authors', fullAuthorList],
            ['Published', detailValue(publicationDate, 'No publication date on record')],
            ['Source', detailValue(source, 'No primary source on record')],
            ['DOI', detailValue(doi, 'No DOI on record')],
        ]

        function buttonHandler() {
            setArticle(uniqueID)
            return
        }

        return (
            <Box id={uniqueID} py="xs">
                <Group align="flex-start" gap="sm" justify="space-between" wrap="nowrap" mb="xs">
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
                                style={{flex: 1, minWidth: 0, textAlign: 'left'}}>
                                <Text size="sm">
                                    <Text component="span" inherit c={accentColor} fw={600} td="underline">{title}</Text>, by {finalName} ({year}).
                                </Text>
                            </UnstyledButton>
                        </HoverCard.Target>
                        <HoverCard.Dropdown className="extendedCitationDetails">
                            <Stack gap="xs">
                                <Text c="milkyPurple.4" fw={700} size="xs" tt="uppercase">
                                    Extended Citation Details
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
                                    <Button size="xs" variant="light" onClick={buttonHandler}>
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

                    <Text size="sm" ta="right" style={{flexShrink: 0}}>
                        {scoreMode === 'oracle' ? (
                            <>
                                Cites <Text component="span" inherit c={accentColor} fw={700} td="underline">{score.toLocaleString()}</Text>{' '}
                                {score === 1 ? 'Work' : 'Works'}
                            </>
                        ) : (
                            <>
                                Cited by <Text component="span" inherit c={accentColor} fw={700} td="underline">{score.toLocaleString()}</Text>{' '}
                                {score === 1 ? 'Work' : 'Works'}
                            </>
                        )}
                    </Text>
                </Group>
                <Divider variant="dashed" color="petrolSpace.5" mt="sm" mx="xl" />
            </Box>
        )
    }
}

export default MenuInConversationCard
