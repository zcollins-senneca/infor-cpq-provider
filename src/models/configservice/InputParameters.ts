import type { DataType } from "./DataType";

export interface InputParameters {
    application: Application;
    part: Part;
    mode: 0 | 1 | 2;
    profile: string;
    headerDetail: HeaderDetail;
    sourceHeaderDetail: HeaderDetail;
    variantKey: string;
    integrationParameters: IntegrationParameter[] | [];
    rapidOptions: RapidOption[] | [];
}

export interface Application {
    instance: string;
    name: string;
    user: string;
}

export interface Part {
    namespace: string;
    name: string;
}

export interface HeaderDetail {
    headerId: string | null;
    detailId: string | null;
}

export interface IntegrationParameter {
    name: string;
    type: DataType;
    isNull: boolean;
    simpleValue: string;
    isJsonObject: boolean;
}

export interface RapidOption{
    variableName: string;
    valueExpression: string;
}