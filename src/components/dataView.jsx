import { useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

// Ui Library Imports
import { useLocalStorage, useMediaQuery } from '@mantine/hooks';
import {
    ActionIcon,
    Box,
    Center,
    CloseButton,
    Grid,
    Group,
    Input,
    Pagination,
    rem,
    Select,
    SimpleGrid,
    Skeleton,
    Stack,
    Text,
    TextInput,
    Title
} from "@mantine/core";
import { getHotkeyHandler } from '@mantine/hooks';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';

// Local imports
import { IconSearch } from '@/components/icons'
import LayoutToggle from '@/components/layoutToggle';
import Error from './error';
import If from '@/components/if';
import classes from './dataView.module.css';
//------------------------------

const SearchInput = ({ query, onQueryChanged }) => {
    const { t } = useTranslation();
    const [value, setValue] = useState(query || '');
    const searchIcon = (<ActionIcon size={32} disabled={!value || value == ''} variant='transparent'
        onClick={() => onQueryChanged(value)} >
        <IconSearch style={{ width: rem(18), height: rem(18) }} stroke={1.5} />
    </ActionIcon>);

    const onClear = () => {
        setValue("");
        onQueryChanged("")
    }

    const onSubmit = () => {
        onQueryChanged(value);
    }

    let closeIcon = null;
    if (value && value != '') {
        closeIcon = (<CloseButton onClick={onClear} />);
    }

    return (<Input.Wrapper>
        <TextInput
            placeholder={t('search.title')}
            value={value}
            style={{ maxWidth: '200px' }}
            onChange={e => setValue(e.target.value)}
            leftSection={searchIcon}
            rightSectionWidth={42}
            rightSection={<Group>
                {closeIcon}
            </Group>}
            onKeyDown={getHotkeyHandler([
                ['Enter', onSubmit]
            ])}
        />
    </Input.Wrapper>)
}

SearchInput.propTypes = {
    query: PropTypes.string,
    onQueryChanged: PropTypes.func
}
//------------------------------

const DataView = ({
    title,
    emptyText,
    dataSource = null,
    isFetching = false,
    isError = false,
    errorTitle = '',
    errorDetail = '',
    onReload = () => { },
    actions = null,
    footer = null,
    showHeader = true,
    //Draggable
    draggable = false,
    droppableId = null,
    onOrderChanged = () => { },
    //View
    showViewToggle = true,
    defaultViewType = "list",
    viewToggleKey,
    //Search
    showSearch,
    searchValue,
    onSearchChanged = () => { },
    //Pagination
    showPagination = true,
    onPageChanged = () => { },
    onPageSizeChanged = () => { },
    //Filters
    extraFilters = null,
    // Extra content (e.g. links to other filters) shown under emptyText
    // when there's nothing to display.
    emptyContent = null,
    //Render
    cardRender = null,
    listItemRender = () => null,
    cols = { base: 1, sm: 2, md: 3, lg: 4 },
    spacing = { base: 10, sm: 'xl' },
    verticalSpacing = { base: 'md', sm: 'xl' },
    // When true, cards flow in a wrapping row sized by their own width
    // instead of a fixed number of columns per breakpoint -- for card
    // components (e.g. BookCard) that already set their own fixed width.
    fluid = false,
    // The minimum width a fluid card's column can shrink to before wrapping to a new line.
    fluidMinWidth = 220,
}) => {
    const [viewType, setViewType] = useLocalStorage({
        key: viewToggleKey,
        defaultValue: defaultViewType,
    });

    const isNarrow = useMediaQuery('(max-width: 48em)');
    const hasCardView = Boolean(cardRender);

    // The fluid+draggable card row (see below) pads a short last row with invisible,
    // zero-height fillers so justify="space-between" spaces it the same as a full row
    // instead of spreading its few cards edge-to-edge. How many are needed depends on
    // how many columns actually fit at the current width, which only the browser knows,
    // so it's measured from the real (non-filler) cards' own layout: how many share the
    // first card's row, and how many more of them would be needed to fill out the last
    // row. Re-measured on resize since that column count changes with viewport width.
    const fluidGroupRef = useRef(null);
    const [fluidFillerCount, setFluidFillerCount] = useState(0);
    const [fluidItemWidth, setFluidItemWidth] = useState(0);
    const [resizeTick, setResizeTick] = useState(0);

    useLayoutEffect(() => {
        const container = fluidGroupRef.current;
        if (!container) return;
        const realItems = Array.from(container.children).filter((el) => !el.dataset.filler);
        if (realItems.length === 0) {
            if (fluidFillerCount !== 0) setFluidFillerCount(0);
            return;
        }
        const firstRect = realItems[0].getBoundingClientRect();
        const columns = realItems.filter((el) => Math.abs(el.getBoundingClientRect().top - firstRect.top) < 1).length;
        const remainder = realItems.length % columns;
        const needed = remainder === 0 ? 0 : columns - remainder;
        if (needed !== fluidFillerCount) setFluidFillerCount(needed);
        if (firstRect.width !== fluidItemWidth) setFluidItemWidth(firstRect.width);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dataSource, resizeTick]);

    useLayoutEffect(() => {
        const onResize = () => setResizeTick((tick) => tick + 1);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);
    const effectiveViewType = !hasCardView ? 'list' : (isNarrow ? 'card' : viewType);
    const hasToolbarContent = Boolean(title || actions || showSearch || extraFilters || (showViewToggle && hasCardView));

    const toggleViewType = () =>
        setViewType((current) =>
            current === 'card' ? 'list' : 'card'
        );

    let content = null;
    const hasMultiplePages = (dataSource?.pageCount ?? 0) > 1;
    const pageination = (<Group>
        <Pagination siblings={2}
            total={dataSource?.pageCount}
            defaultValue={dataSource?.currentPageIndex}
            onChange={onPageChanged}
            withControls
            withEdges
            hideWithOnePage
        />
        <If condition={hasMultiplePages}>
            <Select width={100}
                value={`${dataSource?.pageSize}`}
                data={[
                    { value: '12', label: '12' },
                    { value: '24', label: '24' },
                    { value: '48', label: '48' },
                    { value: '96', label: '96' },
                ]}
                withCheckIcon
                checkIconPosition='right'
                onChange={onPageSizeChanged}
                comboboxProps={{ width: 100 }}
                styles={{
                    wrapper: { width: 100 }
                }}
            />
        </If>
    </Group>
    )

    if (isFetching) {
        if (effectiveViewType == 'card') {
            content = fluid ? (
                <div className={classes.fluidGrid} style={{ '--fluid-min-width': `${fluidMinWidth}px` }}>
                    {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={327} />)}
                </div>
            ) : (
                <SimpleGrid
                    cols={cols}
                    spacing={{ base: 10, sm: 'xl' }}
                    verticalSpacing={{ base: 'md', sm: 'xl' }}
                >
                    {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={327} />)}
                </SimpleGrid>)
        } else {
            content = (
                <Stack align="stretch"
                    justify="center"
                    gap="md">
                    {Array(12).fill(1).map((_, index) => <Skeleton key={index} height={75} m={4} />)}
                </Stack>)
        }
    } else if (isError) {
        content = (
            <Error title={errorTitle}
                detail={errorDetail}
                onRetry={onReload} />)
    } else if (dataSource && dataSource.data.length > 0) {
        if (effectiveViewType === 'card') {
            content = (<Stack>
                {fluid ? (
                    draggable ? (
                        // justify="space-between" spreads a full row's cards edge-to-edge; to
                        // keep a short last row from doing the same with just its few cards,
                        // invisible zero-height fillers (see the effect above) pad it out so
                        // space-between spaces it identically to a full row, leaving the real
                        // cards flush to one side.
                        <Group ref={fluidGroupRef} gap={spacing} justify="space-between">
                            {dataSource.data.map((item, index) => cardRender(item, index))}
                            {Array.from({ length: fluidFillerCount }, (_, i) => (
                                <div key={`filler-${i}`} data-filler="true" aria-hidden="true"
                                    style={{ width: fluidItemWidth, height: 0 }} />
                            ))}
                        </Group>
                    ) : (
                        <div className={classes.fluidGrid} style={{ '--fluid-min-width': `${fluidMinWidth}px` }}>
                            {dataSource.data.map((item, index) => cardRender(item, index))}
                        </div>
                    )
                ) : (
                    <SimpleGrid
                        cols={cols}
                        spacing={spacing}
                        verticalSpacing={verticalSpacing}
                    >
                        {dataSource.data.map((item, index) => cardRender(item, index))}
                    </SimpleGrid>
                )}
                <If condition={showPagination && hasMultiplePages}>
                    <Center className={classes.controlsRow}>
                        {pageination}
                    </Center>
                </If>
            </Stack>);
        } else {
            content = (
                <Stack>
                    <Stack align="stretch"
                        justify="center"
                        gap="md">
                        {dataSource.data.map((item, index) => listItemRender(item, index))}
                    </Stack>
                    <If condition={showPagination && hasMultiplePages}>
                        <Center className={classes.controlsRow}>
                            {pageination}
                        </Center>
                    </If>
                </Stack>)
        }
    } else {
        content = (
            <Stack>
                <Center h={100}>
                    <Stack align="center" gap="xs">
                        <Text>{emptyText}</Text>
                        <If condition={emptyContent}>{emptyContent}</If>
                    </Stack>
                </Center>
                <If condition={showPagination && hasMultiplePages}>
                    <Center className={classes.controlsRow}>
                        {pageination}
                    </Center>
                </If>
            </Stack>)
    }
    return (<>
        <If condition={showHeader && hasToolbarContent}>
            <Grid gutter="xs" align="center" className={classes.controlsRow} mb="sm">
                <Grid.Col span="auto">
                    <If condition={title}>
                        <Title order={3}>{title}</Title>
                    </If>
                    <If condition={actions}>
                        {actions}
                    </If>
                </Grid.Col>
                <Grid.Col span="auto"></Grid.Col>
                <Grid.Col span="contents" visibleFrom="sm">
                    <Group justify="space-between">
                        <If condition={showSearch}>
                            <SearchInput query={searchValue} onQueryChanged={onSearchChanged} />
                        </If>
                        <If condition={extraFilters}>
                            {extraFilters}
                        </If>
                        <If condition={showViewToggle && hasCardView}>
                            <LayoutToggle value={viewType} onChange={toggleViewType} />
                        </If>
                    </Group>
                </Grid.Col>
                <Grid.Col hiddenFrom="sm">
                    <Group justify="space-between">
                        <If condition={showSearch}>
                            <SearchInput query={searchValue} onQueryChanged={onSearchChanged} />
                        </If>
                        <If condition={extraFilters}>
                            {extraFilters}
                        </If>
                        <If condition={showViewToggle && hasCardView && !isNarrow}>
                            <LayoutToggle value={viewType} onChange={toggleViewType} />
                        </If>
                    </Group>
                </Grid.Col>
            </Grid>
        </If>
        <If condition={draggable} elseChildren={content}>
            <DragDropContext onDragEnd={onOrderChanged}>
                <Droppable droppableId={droppableId} direction={effectiveViewType == 'card' ? "horizontal" : "vertical"}>
                    {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef}>
                            {content}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </DragDropContext>
        </If>
        <If condition={footer}>
            <Box mt="md">
                {footer}
            </Box>
        </If>
    </>)
}

DataView.propTypes = {
    title: PropTypes.string,
    emptyText: PropTypes.string,
    dataSource: PropTypes.shape({
        pageSize: PropTypes.number,
        pageCount: PropTypes.number,
        currentPageIndex: PropTypes.number,
        totalCount: PropTypes.number,
        data: PropTypes.array,
    }),
    isFetching: PropTypes.bool,
    isError: PropTypes.bool,
    errorTitle: PropTypes.string,
    errorDetail: PropTypes.string,
    actions: PropTypes.any,
    footer: PropTypes.any,
    showHeader: PropTypes.bool,
    draggable: PropTypes.bool,
    droppableId: PropTypes.string,
    onOrderChanged: PropTypes.func,
    showViewToggle: PropTypes.bool,
    defaultViewType: PropTypes.string,
    viewToggleKey: PropTypes.string,
    extraFilters: PropTypes.any,
    emptyContent: PropTypes.any,
    showSearch: PropTypes.bool,
    searchValue: PropTypes.string,
    showPagination: PropTypes.bool,
    onSearchChanged: PropTypes.func,
    cardRender: PropTypes.func,
    listItemRender: PropTypes.func,
    onReload: PropTypes.func,
    onPageChanged: PropTypes.func,
    onPageSizeChanged: PropTypes.func,
    cols: PropTypes.any,
    spacing: PropTypes.any,
    verticalSpacing: PropTypes.any,
    fluid: PropTypes.bool,
    fluidMinWidth: PropTypes.number,
}

export default DataView;