import { loadCultureFiles } from '../common/culture-loader';
import {
    CollaborativeEditingHandler,
    SheetModel,
    Spreadsheet
} from '@syncfusion/ej2-spreadsheet';
import { Button } from '@syncfusion/ej2-buttons';
import { Tooltip } from '@syncfusion/ej2-popups';
import { CollaborationClient } from '@syncfusion/ej2-collaborator';
import { SpreadsheetEditorAdapter } from './spreadsheet-editor-adapter';
import * as dataSource from './collaborative-editing-data.json';

const SERVICE_URL: string = 'https://appservice-267100-e9c8cxaab6a2dfeu.centralindia-01.azurewebsites.net/';

const collaboratorNames: string[] = [
    'Alex Morgan', 'Avery Brooks', 'Blake Turner', 'Cameron Reed',
    'Casey Parker', 'Charlie Evans', 'Dakota Hayes', 'Drew Bennett',
    'Elliot Cooper', 'Emerson Clark', 'Finley Adams', 'Frankie Collins',
    'Harper Lewis', 'Hayden Scott', 'Jamie Carter', 'Jordan Mitchell',
    'Jules Anderson', 'Kai Roberts', 'Kelly Morgan', 'Kendall Bailey',
    'Lane Foster', 'Logan Murphy', 'Marley Hughes', 'Morgan Bell',
    'Noel Richardson', 'Oakley Ward', 'Parker James', 'Payton Brooks',
    'Quinn Stewart', 'Reese Phillips', 'Remy Watson', 'Riley Turner',
    'Robin Coleman', 'Rowan Jenkins', 'Sage Perry', 'Sam Taylor',
    'Shawn Baker', 'Skyler Price', 'Spencer Russell', 'Sydney Griffin',
    'Taylor Foster', 'Terry Howard', 'Toby Simmons', 'Tracy Patterson',
    'Val Carter', 'Wesley Morris', 'Winter Bennett', 'Zion Parker',
    'Arden Wells', 'Bailey Ross'
];

Spreadsheet.Inject(CollaborativeEditingHandler);

/**
 * Resolves the collaborative editing room from the normal URL query string.
 * The room ID is stored before the hash because the Sample Browser owns and
 * rewrites the hash route.
 */
function resolveRoomName(): string {
    const currentUrl: URL = new URL(window.location.href);
    let roomName: string =
        (currentUrl.searchParams.get('id') || '').trim();

    if (!roomName) {
        const hash: string = currentUrl.hash;
        const queryIndex: number = hash.indexOf('?');

        if (queryIndex > -1) {
            const hashParameters: URLSearchParams =
                new URLSearchParams(
                    hash.substring(queryIndex + 1)
                );

            roomName =
                (hashParameters.get('id') || '').trim();

            currentUrl.hash = hash.substring(0, queryIndex);
        }
    }

    if (!roomName) {
        roomName = Math.random()
            .toString(32)
            .slice(2);
    }

    currentUrl.searchParams.set('id', roomName);

    window.history.replaceState(
        {},
        '',
        currentUrl.toString()
    );

    return roomName;
}

/**
 * Collaborative Editing sample.
 */
(window as any).default = (): void => {
    loadCultureFiles();

    const sheets: SheetModel[] = [
        {
            name: 'Order Details',
            ranges: [
                {
                    dataSource: (dataSource as any).orderDetails,
                    startCell: 'A1'
                }
            ]
        }
    ];

    const roomName: string = resolveRoomName();

    let collaborationAdapter: SpreadsheetEditorAdapter;
    let collaborationClient: CollaborationClient;
    let collaborationInitialized: boolean = false;
    let copiedStateTimer: number;
    let shareTooltip: Tooltip;
    let shareButton: Button;
    let copyButton: Button;

    const spreadsheet: Spreadsheet = new Spreadsheet({
        sheets: sheets,
        enableCollaborativeEditing: true,
        created: onCreated,
        actionComplete: onActionComplete
    });

    spreadsheet.appendTo('#spreadsheet');

    shareButton = new Button({
        content: 'Share',
        cssClass: 'e-primary'
    });
    shareButton.appendTo('#collaboration-share-button');

    copyButton = new Button({
        content: 'Copy URL',
        cssClass: 'e-primary'
    });
    copyButton.appendTo('#collaboration-copy-url');

    const shareButtonElement: HTMLElement =
        document.getElementById(
            'collaboration-share-button'
        );
    const copyButtonElement: HTMLElement =
        document.getElementById(
            'collaboration-copy-url'
        );
    const shareUrlInput: HTMLInputElement =
        document.getElementById(
            'collaboration-share-url'
        ) as HTMLInputElement;
    const tooltipContent: HTMLElement =
        document.getElementById(
            'collaboration-share-tooltip'
        );

    shareTooltip = new Tooltip({
        content: tooltipContent,
        opensOn: 'Custom',
        position: 'BottomCenter',
        cssClass: 'collaboration-share-tooltip',
        showTipPointer: true,
        isSticky: false
    });
    shareTooltip.appendTo(shareButtonElement);

    shareButtonElement.addEventListener(
        'click',
        toggleShareTooltip
    );
    copyButtonElement.addEventListener(
        'click',
        copyShareUrl
    );
    shareUrlInput.addEventListener(
        'focus',
        (): void => shareUrlInput.select()
    );
    document.addEventListener(
        'mousedown',
        handleDocumentMouseDown
    );
    document.addEventListener(
        'scroll',
        closeShareTooltip,
        true
    );
    window.addEventListener(
        'resize',
        closeShareTooltip
    );

    async function onCreated(): Promise<void> {
        await initializeCollaboration();
    }

    function onActionComplete(args: any): void {
        if (!collaborationInitialized ||
            !collaborationAdapter ||
            !collaborationClient) {
            return;
        }

        collaborationAdapter.sendActionToServer(args);
    }

    async function initializeCollaboration(): Promise<void> {
        if (collaborationInitialized) {
            return;
        }

        collaborationInitialized = true;

        const currentUser: string =
            getCurrentUserName();

        collaborationAdapter =
            new SpreadsheetEditorAdapter(
                spreadsheet,
                SERVICE_URL,
                currentUser,
                roomName
            );

        try {
            await collaborationAdapter
                .loadFromServer('Sample');

            collaborationClient =
                new CollaborationClient(
                    collaborationAdapter,
                    {
                        serviceUrl: SERVICE_URL,
                        currentUser: currentUser
                    }
                );

            await collaborationClient
                .joinRoomAsync(roomName);

            shareUrlInput.value = getShareUrl();

            console.log(
                '[Collaborative Editing] Joined room',
                roomName
            );
        } catch (error) {
            collaborationInitialized = false;
            collaborationAdapter = null;
            collaborationClient = null;

            console.error(
                '[Collaborative Editing] Failed to join the room.',
                error
            );
        }
    }

    function toggleShareTooltip(): void {
        const tooltipElement: HTMLElement =
            document.querySelector(
                '.collaboration-share-tooltip.e-tooltip-wrap'
            ) as HTMLElement;

        if (tooltipElement &&
            tooltipElement.classList.contains(
                'e-popup-open'
            )) {
            closeShareTooltip();
        } else {
            shareUrlInput.value = getShareUrl();
            shareTooltip.open(shareButtonElement);
        }
    }

    function closeShareTooltip(): void {
        if (shareTooltip) {
            shareTooltip.close();
        }
    }

    function handleDocumentMouseDown(
        event: MouseEvent
    ): void {
        const target: Node = event.target as Node;
        const tooltipElement: HTMLElement =
            document.querySelector(
                '.collaboration-share-tooltip.e-tooltip-wrap'
            ) as HTMLElement;

        if ((shareButtonElement &&
            shareButtonElement.contains(target)) ||
            (tooltipElement &&
            tooltipElement.contains(target))) {
            return;
        }

        closeShareTooltip();
    }

    async function copyShareUrl(): Promise<void> {
        const collaborationUrl: string = getShareUrl();
        shareUrlInput.value = collaborationUrl;

        try {
            await navigator.clipboard.writeText(
                collaborationUrl
            );
            showCopiedState();
        } catch (error) {
            shareUrlInput.select();
            document.execCommand('copy');
            showCopiedState();
        }
    }

    function showCopiedState(): void {
        copyButton.content = 'Copied!';
        copyButton.dataBind();

        if (copiedStateTimer) {
            window.clearTimeout(copiedStateTimer);
        }

        copiedStateTimer = window.setTimeout(
            (): void => {
                copyButton.content = 'Copy URL';
                copyButton.dataBind();
            },
            3000
        );
    }

    function getCurrentUserName(): string {
        const currentUrl: URL = new URL(
            window.location.href
        );
        let userName: string =
            (currentUrl.searchParams.get('name') || '')
                .trim();

        if (!userName) {
            const hash: string = currentUrl.hash;
            const queryIndex: number = hash.indexOf('?');

            if (queryIndex > -1) {
                const hashParameters: URLSearchParams =
                    new URLSearchParams(
                        hash.substring(queryIndex + 1)
                    );

                userName =
                    (hashParameters.get('name') || '')
                        .trim();
            }
        }

        return userName || generateCollaboratorName();
    }

    function generateCollaboratorName(): string {
        return collaboratorNames[
            Math.floor(
                Math.random() * collaboratorNames.length
            )
        ];
    }

    function getShareUrl(): string {
        const currentUrl: URL = new URL(
            window.location.href
        );
        const hash: string = currentUrl.hash;
        const queryIndex: number = hash.indexOf('?');

        if (queryIndex > -1) {
            currentUrl.hash = hash.substring(0, queryIndex);
        }

        currentUrl.searchParams.set('id', roomName);
        currentUrl.searchParams.delete('name');

        return currentUrl.toString();
    }
};
