import etALSearch from "../../../../oa_middleware/etal/etalSearch";
import useNetworkGraphContext from "../../hooks/useNetworkGraphContext";
import utils from "../../front_end_utils/utils";
import { Button, Group, Paper, Stack, Text, Title, Tooltip } from "@mantine/core";
import { useState } from "react";

function CitationCard({ citationObj, setSearchResults }) {
  const { loadData } = useNetworkGraphContext();
  const [loading, setLoading] = useState(false);
  const unsupported = etALSearch.hasTooManyCitations(citationObj);

  //Populating template for CitationCard
  const template = {};
  template.title = citationObj.display_name ?? "No primary title on record";
  template.externalID = citationObj.external_id ?? "No DOI on record";
  template.id = etALSearch._extractOpenAlexID(citationObj.id);
  template.author = citationObj.hint ?? "No authors on record";
  template.citationsCount =
    citationObj.cited_by_count ?? "No citation data exists";

  //Creating clickHandler function
  async function clickHandler() {
    if (unsupported) return;

    setLoading(true);
    try {
      const selectedWork = await etALSearch.getWorkByOpenAlexID(citationObj.id);
      // Setting an id hides the list; the results are kept so a failure can restore it.
      setSearchResults((prev) => ({
        ...prev,
        waiting: false,
        id: selectedWork.id,
        error: null,
      }));

      await loadData(selectedWork);
    } catch (error) {
      console.error(error);
      setSearchResults((prev) => ({
        ...prev,
        id: null,
        error: utils.describeLoadError(error),
      }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Tooltip
      label={etALSearch.TOO_MANY_CITATIONS_MESSAGE}
      disabled={!unsupported}
      events={{ hover: true, focus: true, touch: true }}
      multiline
      w={260}
    >
      <Paper
        id={template.id}
        className={unsupported ? "citationCardUnsupported" : undefined}
        p="sm"
        radius="md"
        withBorder
      >
        <Stack gap={4}>
          <Title order={3} size="sm">{template.title}</Title>
          <Text size="xs" fs="italic" c="dimmed">
            {template.author}
          </Text>
          <Text size="xs" c="dimmed">
            {template.externalID}, cited by: {template.citationsCount}
          </Text>
          <Group justify="flex-end" mt="xs">
            {/* aria-disabled keeps the button focusable so keyboard users get the tooltip */}
            <Button
              size="xs"
              variant="light"
              loading={loading}
              data-disabled={unsupported || undefined}
              aria-disabled={unsupported || undefined}
              onClick={clickHandler}
            >
              Visualize article
            </Button>
          </Group>
        </Stack>
      </Paper>
    </Tooltip>
  );
}

export default CitationCard;
