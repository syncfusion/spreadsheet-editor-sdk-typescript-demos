var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (_) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
define(["require", "exports", "../common/culture-loader", "@syncfusion/ej2-spreadsheet", "@syncfusion/ej2-buttons", "@syncfusion/ej2-popups", "@syncfusion/ej2-collaborator", "./spreadsheet-editor-adapter", "./collaborative-editing-data.json"], function (require, exports, culture_loader_1, ej2_spreadsheet_1, ej2_buttons_1, ej2_popups_1, ej2_collaborator_1, spreadsheet_editor_adapter_1, dataSource) {
    "use strict";
    Object.defineProperty(exports, "__esModule", { value: true });
    var SERVICE_URL = 'https://appservice-267100-e9c8cxaab6a2dfeu.centralindia-01.azurewebsites.net/';
    var collaboratorNames = [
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
    ej2_spreadsheet_1.Spreadsheet.Inject(ej2_spreadsheet_1.CollaborativeEditingHandler);
    function resolveRoomName() {
        var currentUrl = new URL(window.location.href);
        var roomName = (currentUrl.searchParams.get('id') || '').trim();
        if (!roomName) {
            var hash = currentUrl.hash;
            var queryIndex = hash.indexOf('?');
            if (queryIndex > -1) {
                var hashParameters = new URLSearchParams(hash.substring(queryIndex + 1));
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
        window.history.replaceState({}, '', currentUrl.toString());
        return roomName;
    }
    window.default = function () {
        (0, culture_loader_1.loadCultureFiles)();
        var sheets = [
            {
                name: 'Order Details',
                ranges: [
                    {
                        dataSource: dataSource.orderDetails,
                        startCell: 'A1'
                    }
                ]
            }
        ];
        var roomName = resolveRoomName();
        var collaborationAdapter;
        var collaborationClient;
        var collaborationInitialized = false;
        var copiedStateTimer;
        var shareTooltip;
        var shareButton;
        var copyButton;
        var spreadsheet = new ej2_spreadsheet_1.Spreadsheet({
            sheets: sheets,
            enableCollaborativeEditing: true,
            created: onCreated,
            actionComplete: onActionComplete
        });
        spreadsheet.appendTo('#spreadsheet');
        shareButton = new ej2_buttons_1.Button({
            content: 'Share',
            cssClass: 'e-primary'
        });
        shareButton.appendTo('#collaboration-share-button');
        copyButton = new ej2_buttons_1.Button({
            content: 'Copy URL',
            cssClass: 'e-primary'
        });
        copyButton.appendTo('#collaboration-copy-url');
        var shareButtonElement = document.getElementById('collaboration-share-button');
        var copyButtonElement = document.getElementById('collaboration-copy-url');
        var shareUrlInput = document.getElementById('collaboration-share-url');
        var tooltipContent = document.getElementById('collaboration-share-tooltip');
        shareTooltip = new ej2_popups_1.Tooltip({
            content: tooltipContent,
            opensOn: 'Custom',
            position: 'BottomCenter',
            cssClass: 'collaboration-share-tooltip',
            showTipPointer: true,
            isSticky: false
        });
        shareTooltip.appendTo(shareButtonElement);
        shareButtonElement.addEventListener('click', toggleShareTooltip);
        copyButtonElement.addEventListener('click', copyShareUrl);
        shareUrlInput.addEventListener('focus', function () { return shareUrlInput.select(); });
        document.addEventListener('mousedown', handleDocumentMouseDown);
        document.addEventListener('scroll', closeShareTooltip, true);
        window.addEventListener('resize', closeShareTooltip);
        function onCreated() {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, initializeCollaboration()];
                        case 1:
                            _a.sent();
                            return [2];
                    }
                });
            });
        }
        function onActionComplete(args) {
            if (!collaborationInitialized ||
                !collaborationAdapter ||
                !collaborationClient) {
                return;
            }
            collaborationAdapter.sendActionToServer(args);
        }
        function initializeCollaboration() {
            return __awaiter(this, void 0, void 0, function () {
                var currentUser, error_1;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (collaborationInitialized) {
                                return [2];
                            }
                            collaborationInitialized = true;
                            currentUser = getCurrentUserName();
                            collaborationAdapter =
                                new spreadsheet_editor_adapter_1.SpreadsheetEditorAdapter(spreadsheet, SERVICE_URL, currentUser, roomName);
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 4, , 5]);
                            return [4, collaborationAdapter
                                    .loadFromServer('Sample')];
                        case 2:
                            _a.sent();
                            collaborationClient =
                                new ej2_collaborator_1.CollaborationClient(collaborationAdapter, {
                                    serviceUrl: SERVICE_URL,
                                    currentUser: currentUser
                                });
                            return [4, collaborationClient
                                    .joinRoomAsync(roomName)];
                        case 3:
                            _a.sent();
                            shareUrlInput.value = getShareUrl();
                            console.log('[Collaborative Editing] Joined room', roomName);
                            return [3, 5];
                        case 4:
                            error_1 = _a.sent();
                            collaborationInitialized = false;
                            collaborationAdapter = null;
                            collaborationClient = null;
                            console.error('[Collaborative Editing] Failed to join the room.', error_1);
                            return [3, 5];
                        case 5: return [2];
                    }
                });
            });
        }
        function toggleShareTooltip() {
            var tooltipElement = document.querySelector('.collaboration-share-tooltip.e-tooltip-wrap');
            if (tooltipElement &&
                tooltipElement.classList.contains('e-popup-open')) {
                closeShareTooltip();
            }
            else {
                shareUrlInput.value = getShareUrl();
                shareTooltip.open(shareButtonElement);
            }
        }
        function closeShareTooltip() {
            if (shareTooltip) {
                shareTooltip.close();
            }
        }
        function handleDocumentMouseDown(event) {
            var target = event.target;
            var tooltipElement = document.querySelector('.collaboration-share-tooltip.e-tooltip-wrap');
            if ((shareButtonElement &&
                shareButtonElement.contains(target)) ||
                (tooltipElement &&
                    tooltipElement.contains(target))) {
                return;
            }
            closeShareTooltip();
        }
        function copyShareUrl() {
            return __awaiter(this, void 0, void 0, function () {
                var collaborationUrl, error_2;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            collaborationUrl = getShareUrl();
                            shareUrlInput.value = collaborationUrl;
                            _a.label = 1;
                        case 1:
                            _a.trys.push([1, 3, , 4]);
                            return [4, navigator.clipboard.writeText(collaborationUrl)];
                        case 2:
                            _a.sent();
                            showCopiedState();
                            return [3, 4];
                        case 3:
                            error_2 = _a.sent();
                            shareUrlInput.select();
                            document.execCommand('copy');
                            showCopiedState();
                            return [3, 4];
                        case 4: return [2];
                    }
                });
            });
        }
        function showCopiedState() {
            copyButton.content = 'Copied!';
            copyButton.dataBind();
            if (copiedStateTimer) {
                window.clearTimeout(copiedStateTimer);
            }
            copiedStateTimer = window.setTimeout(function () {
                copyButton.content = 'Copy URL';
                copyButton.dataBind();
            }, 3000);
        }
        function getCurrentUserName() {
            var currentUrl = new URL(window.location.href);
            var userName = (currentUrl.searchParams.get('name') || '')
                .trim();
            if (!userName) {
                var hash = currentUrl.hash;
                var queryIndex = hash.indexOf('?');
                if (queryIndex > -1) {
                    var hashParameters = new URLSearchParams(hash.substring(queryIndex + 1));
                    userName =
                        (hashParameters.get('name') || '')
                            .trim();
                }
            }
            return userName || generateCollaboratorName();
        }
        function generateCollaboratorName() {
            return collaboratorNames[Math.floor(Math.random() * collaboratorNames.length)];
        }
        function getShareUrl() {
            var currentUrl = new URL(window.location.href);
            var hash = currentUrl.hash;
            var queryIndex = hash.indexOf('?');
            if (queryIndex > -1) {
                currentUrl.hash = hash.substring(0, queryIndex);
            }
            currentUrl.searchParams.set('id', roomName);
            currentUrl.searchParams.delete('name');
            return currentUrl.toString();
        }
    };
});
