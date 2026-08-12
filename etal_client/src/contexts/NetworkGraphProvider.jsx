import {useCallback, useMemo, useRef, useState} from 'react'
import {NetworkGraphContext} from '../hooks/useNetworkGraphContext'
import {
  estimateEtAlFetchTimeMS,
  GRAPH_COMPLETION_ANIMATION_MS,
  GRAPH_READY_HOLD_MS,
} from '../front_end_utils/networkLoading'
import {fetchNetworkGraphData} from '../services/networkGraphService'

//-------------Shared Graph State-----------------
const initialState = {
  data: null,
  loading: false,
  loadingPhase: null,
  timeToLoadMS: null,
  selectedArticle: null,
  hoveredNodeId: null,
  graphMode: "citations",
};

function NetworkGraphProvider({children}) {
  const [state, setStateInternal] = useState({...initialState})
  const graphViewportRef = useRef(null)
  const [isViewportReady, setIsViewportReady] = useState(false)

  const updateState = useCallback(function updateState(newState) {
    setStateInternal((prev) => {
      return {...prev, ...newState}
    })
  }, [])

  //-------------Graph Loading Actions-----------------
  const loadData = useCallback(async function loadData(citationObj) {
    console.log('LOADING', citationObj)
    updateState({
      loading: true,
      loadingPhase: 'fetching',
      timeToLoadMS: estimateEtAlFetchTimeMS(citationObj.cited_by_count),
      selectedArticle: null,
      hoveredNodeId: null,
      graphMode: 'citations',
    })

    try {
      const data = await fetchNetworkGraphData(citationObj)
      updateState({data, loadingPhase: 'completing'})

      await new Promise(resolve =>
        setTimeout(resolve, GRAPH_COMPLETION_ANIMATION_MS + GRAPH_READY_HOLD_MS),
      )

      console.log('SETTING LOADING FALSE')
      updateState({loading: false, loadingPhase: null})
    } catch (error) {
      updateState({loading: false, loadingPhase: null})
      throw error
    }
  }, [updateState])

  //-------------Graph Interaction Actions-----------------
  const setArticle = useCallback(function setArticle(articleId) {
    updateState({selectedArticle: {id: articleId}})
  }, [updateState])

  const setHoveredNodeId = useCallback(function setHoveredNodeId(articleId) {
    updateState({hoveredNodeId: articleId})
  }, [updateState])

  const setGraphMode = useCallback(function setGraphMode(mode) {
    if (mode === 'citations' || mode === 'oracle') {
      updateState({graphMode: mode})
    }
  }, [updateState])

  const registerGraphViewport = useCallback(function registerGraphViewport(controller) {
    graphViewportRef.current = controller
    setIsViewportReady(true)

    return () => {
      if (graphViewportRef.current !== controller) return
      graphViewportRef.current = null
      setIsViewportReady(false)
    }
  }, [])

  const zoomIn = useCallback(() => graphViewportRef.current?.zoomIn(), [])
  const zoomOut = useCallback(() => graphViewportRef.current?.zoomOut(), [])
  const resetView = useCallback(() => graphViewportRef.current?.resetView(), [])

  //-------------Context Interface-----------------
  const value = useMemo(
    () => ({
      ...state,
      isViewportReady,
      loadData,
      setArticle,
      setHoveredNodeId,
      setGraphMode,
      registerGraphViewport,
      zoomIn,
      zoomOut,
      resetView,
    }),
    [
      isViewportReady,
      loadData,
      registerGraphViewport,
      resetView,
      setArticle,
      setHoveredNodeId,
      setGraphMode,
      state,
      zoomIn,
      zoomOut,
    ],
  )

  return (
    <NetworkGraphContext.Provider value={value}>
      {children}
    </NetworkGraphContext.Provider>
  )
}

export default NetworkGraphProvider
