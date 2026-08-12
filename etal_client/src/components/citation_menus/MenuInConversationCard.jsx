import {Box, Divider, Group, Text} from '@mantine/core'
import useNetworkGraphContext from '../../hooks/useNetworkGraphContext'
import ExtendedCitationDetails from './ExtendedCitationDetails'

function MenuInConversationCard({data, scoreMode = 'citations'}) {
    const {setHoveredNodeId} = useNetworkGraphContext()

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
        const accentColor = scoreMode === 'oracle' ? 'oracleGreen.5' : 'amberPulse.5'

        return (
            <Box id={uniqueID} py="xs">
                <Group align="flex-start" gap="sm" justify="space-between" wrap="nowrap" mb="xs">
                    <ExtendedCitationDetails data={data} scoreMode={scoreMode} />

                    <Text size="sm" ta="right" style={{flexShrink: 0}}>
                        {scoreMode === 'oracle' ? (
                            <>
                                Cites <Text
                                    component="span"
                                    inherit
                                    c={accentColor}
                                    fw={700}
                                    td="underline"
                                    tabIndex={0}
                                    aria-label={`Preview graph relationships for ${data.title}`}
                                    style={{cursor: 'pointer'}}
                                    onPointerEnter={() => setHoveredNodeId(uniqueID)}
                                    onPointerLeave={() => setHoveredNodeId(null)}
                                    onFocus={() => setHoveredNodeId(uniqueID)}
                                    onBlur={() => setHoveredNodeId(null)}>{score.toLocaleString()}</Text>{' '}
                                {score === 1 ? 'Work' : 'Works'}
                            </>
                        ) : (
                            <>
                                Cited by <Text
                                    component="span"
                                    inherit
                                    c={accentColor}
                                    fw={700}
                                    td="underline"
                                    tabIndex={0}
                                    aria-label={`Preview graph relationships for ${data.title}`}
                                    style={{cursor: 'pointer'}}
                                    onPointerEnter={() => setHoveredNodeId(uniqueID)}
                                    onPointerLeave={() => setHoveredNodeId(null)}
                                    onFocus={() => setHoveredNodeId(uniqueID)}
                                    onBlur={() => setHoveredNodeId(null)}>{score.toLocaleString()}</Text>{' '}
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
