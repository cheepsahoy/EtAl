import {Button, Group, Stack, Text} from '@mantine/core'
import MenuInConversationCard from './MenuInConversationCard'

function ConversationResultsPage({
    pageNumber,
    pageCount,
    setPageNumber,
    articles,
    scoreMode = 'citations',
    onPageForward,
}) {
    if (articles.length === 0) {
        return <Text size="sm" c="dimmed">Waiting on data...</Text>
    } else {
        const lastPageIndex = pageCount - 1

        function backWardsHandler() {
            if (pageNumber === 0) {
                return
            } else {
                setPageNumber(prev => Math.max(prev - 1, 0))
            }
        }

        function forwardsHandler() {
            if (pageNumber >= lastPageIndex) return
            setPageNumber(pageNumber + 1)
            onPageForward?.()
        }

        return (
            <Stack gap="sm">
                <Stack gap="xs">
                    {articles.map(article => {
                        const uniqueID = article.id ?? 'end-results'
                        return (
                            <div key={uniqueID}>
                                <MenuInConversationCard data={article} scoreMode={scoreMode} />
                            </div>
                        )
                    })}
                </Stack>
                <Group grow>
                    <Button
                        color="milkyPurple"
                        variant="light"
                        size="xs"
                        onClick={backWardsHandler}
                        disabled={pageNumber === 0}>
                        Page Back
                    </Button>
                    <Button
                        color="milkyPurple"
                        variant="light"
                        size="xs"
                        onClick={forwardsHandler}
                        disabled={pageNumber >= lastPageIndex}>
                        Page Forward
                    </Button>
                </Group>
            </Stack>
        )
    }
}

export default ConversationResultsPage
