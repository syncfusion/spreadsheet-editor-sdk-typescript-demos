import { Spreadsheet } from '@syncfusion/ej2-spreadsheet';
import { ICollaborationActionData, ICollaborationProvider } from '@syncfusion/ej2-collaborator';
export declare class SpreadsheetEditorAdapter implements ICollaborationProvider {
    private spreadsheet;
    private serviceUrl;
    private currentUser;
    private roomName;
    currentRoomName: string;
    constructor(spreadsheet: Spreadsheet, serviceUrl: string, currentUser: string, roomName: string);
    loadFromServer(fileName: string): Promise<string>;
    sendActionToServer(action: any): void;
    applyRemoteAction(action: string, data: ICollaborationActionData): void;
}
