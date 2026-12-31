import { useState } from "react";
import { Alert, Anchor, Box, Card, Container, Image, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import etALSearch from "../../../../oa_middleware/etal/etalSearch";
import SearchBar from "../search_functions/SearchBar";
import useNetworkGraphContext from "../../hooks/useNetworkGraphContext";
import utils from "../../front_end_utils/utils";
import searchImage from "../../assets/welcome/search.webp";
import graphImage from "../../assets/welcome/graph.webp";
import panelImage from "../../assets/welcome/panel.webp";

const EXAMPLE_WORK = { id: "W2014083076", title: "The “ideograph”: A link between rhetoric and ideology" };

const steps = [
  {
    title: "Find a work",
    text: "Search by title or DOI and choose the paper or book at the center of the conversation.",
    image: searchImage,
    alt: "Search results for “ideograph”, each with a Visualize article button.",
  },
  {
    title: "See the conversation",
    text: "Your work sits at the center, surrounded by the works that cite it. Bigger circles are cited more often within the conversation.",
    image: graphImage,
    alt: "A network of circles around one central work, with lines joining a selected work to the works that cite it.",
  },
  {
    title: "Follow the connections",
    text: "Select a circle to see its details and highlight the works that cite it.",
    image: panelImage,
    alt: "The Selected Work panel showing a paper’s title, author, citation counts, source, and DOI.",
  },
];

function WelcomeScreen() {
  const { loadData } = useNetworkGraphContext();
  const [exampleLoading, setExampleLoading] = useState(false);
  const [exampleError, setExampleError] = useState(null);

  async function loadExample() {
    setExampleLoading(true);
    setExampleError(null);
    try {
      await loadData(await etALSearch.getWorkByOpenAlexID(EXAMPLE_WORK.id));
    } catch (error) {
      console.error(error);
      setExampleError(utils.describeLoadError(error));
    } finally {
      setExampleLoading(false);
    }
  }

  return (
    <Box component="section" className="welcomeScreen" aria-labelledby="welcome-title">
      <Container size="md" w="100%" my="auto">
        <Stack align="center" gap="md">
          <Stack align="center" gap={2}>
            <Title id="welcome-title" order={1} className="welcomeLogo">
              Et Al
            </Title>
            <Text c="dimmed" size="lg" ta="center">
              See the Conversation, Join the Conversation
            </Text>
          </Stack>

          <Box w="100%" maw={640}>
            <SearchBar />
          </Box>

          <Text size="sm" c="dimmed" ta="center">
            Try an example:{" "}
            <Anchor
              component="button"
              type="button"
              inherit
              c="milkyPurple.3"
              disabled={exampleLoading}
              onClick={loadExample}
            >
              {EXAMPLE_WORK.title}
            </Anchor>
          </Text>
          {exampleError && (
            <Alert color="redNebula" role="alert">{exampleError}</Alert>
          )}

          <SimpleGrid component="ol" className="welcomeSteps" cols={{ base: 1, sm: 3 }} spacing="md" w="100%" mt="lg">
            {steps.map((step, index) => (
              <Card key={step.title} component="li" className="welcomeStep" padding="md" radius="md" withBorder>
                <Card.Section>
                  <Image className="welcomeStepImage" src={step.image} alt={step.alt} />
                </Card.Section>
                <Title order={2} size="md" mt="md" mb={4}>
                  {index + 1}. {step.title}
                </Title>
                <Text size="sm" c="var(--etal-color-text-muted)">{step.text}</Text>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>
      </Container>
    </Box>
  );
}

export default WelcomeScreen;
