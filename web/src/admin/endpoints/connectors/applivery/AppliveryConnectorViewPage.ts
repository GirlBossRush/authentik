/**
 * @file Display details for an Applivery Connector: Overview, Changelog, Permissions
 */

import "#elements/Tabs";
import "#admin/events/ObjectChangelog";
import "#admin/rbac/ak-rbac-object-permission-page";
import "#admin/rbac/ObjectPermissionModal";
import PFButton from "@patternfly/patternfly/components/Button/button.css";
import PFCard from "@patternfly/patternfly/components/Card/card.css";
import PFDescriptionList from "@patternfly/patternfly/components/DescriptionList/description-list.css";
import PFPage from "@patternfly/patternfly/components/Page/page.css";
import PFGrid from "@patternfly/patternfly/layouts/Grid/grid.css";

import { aki } from "#common/api/client";
import { APIError, parseAPIResponseError } from "#common/errors/network";

import { AKElement } from "#elements/Base";
import { setPageDetails } from "#elements/router/meta";
import { SlottedTemplateResult } from "#elements/types";

import { scheduleCard } from "#components/tasks/scheduleCard";
import { taskCard } from "#components/tasks/taskCard";

import { AppliveryConnector, EndpointsApi, ModelEnum } from "@goauthentik/api";

import { msg } from "@lit/localize";
import { CSSResult, html, PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";

const APPLIVERY_CONNECTOR_MODEL = ModelEnum.AuthentikEndpointsConnectorsAppliveryAppliveryconnector;

@customElement("ak-endpoints-connector-applivery-view")
export class AppliveryConnectorViewPage extends AKElement {
    public static styles: CSSResult[] = [
        // ---
        PFCard,
        PFPage,
        PFGrid,
        PFButton,
        PFDescriptionList,
    ];

    //#region Properties

    @property({ type: String, attribute: "connector-id" })
    public connectorID: string | null = null;

    //#endregion

    //#region State

    @state()
    protected connector: AppliveryConnector | null = null;

    @state()
    protected error: APIError | null = null;

    //#endregion

    //#region Lifecycle

    protected refresh(id: string): Promise<void> {
        return aki(EndpointsApi)
            .endpointsAppliveryConnectorsRetrieve({ connectorUuid: id })
            .then((conn) => {
                this.connector = conn;
            })
            .catch(async (error) => {
                this.error = await parseAPIResponseError(error);
            });
    }

    public override willUpdate(changedProperties: PropertyValues<this>): void {
        if (changedProperties.has("connectorID") && this.connectorID) {
            this.refresh(this.connectorID);
        }
    }

    public override updated(changed: PropertyValues<this>): void {
        super.updated(changed);

        setPageDetails({
            icon: "pf-icon pf-icon-data-source",
            header: this.connector?.name,
            description: this.connector?.verboseName,
        });
    }

    //#endregion

    //#region Rendering

    protected renderTabOverview(connector: AppliveryConnector): SlottedTemplateResult {
        return html`<div
            class="pf-c-page__main-section pf-m-no-padding-mobile pf-l-grid pf-m-gutter"
        >
            <div class="pf-l-grid__item pf-m-12-col pf-l-stack__item">
                ${scheduleCard(APPLIVERY_CONNECTOR_MODEL, connector.connectorUuid)}
            </div>

            <div class="pf-l-grid__item pf-m-12-col pf-l-stack__item">
                ${taskCard(APPLIVERY_CONNECTOR_MODEL, connector.connectorUuid)}
            </div>
        </div>`;
    }

    protected override render(): SlottedTemplateResult {
        if (!this.connector) {
            return null;
        }

        return html`<ak-tabs routed>
            <div
                role="tabpanel"
                tabindex="0"
                slot="page-overview"
                id="page-overview"
                aria-label="${msg("Overview", { id: "endpoints.applivery.tabs.overview.label" })}"
            >
                ${this.renderTabOverview(this.connector)}
            </div>

            <div
                role="tabpanel"
                tabindex="0"
                slot="page-changelog"
                id="page-changelog"
                aria-label="${msg("Changelog", { id: "endpoints.applivery.tabs.changelog.label" })}"
                class="pf-c-page__main-section pf-m-no-padding-mobile"
            >
                <div class="pf-c-card">
                    <ak-object-changelog
                        targetModelPk=${this.connector?.connectorUuid || ""}
                        targetModelName=${this.connector?.metaModelName || ""}
                    >
                    </ak-object-changelog>
                </div>
            </div>

            <ak-rbac-object-permission-page
                role="tabpanel"
                tabindex="0"
                slot="page-permissions"
                id="page-permissions"
                aria-label=${msg("Permissions", {
                    id: "endpoints.applivery.tabs.permissions.label",
                })}
                model=${APPLIVERY_CONNECTOR_MODEL}
                objectPk=${this.connector.connectorUuid!}
            ></ak-rbac-object-permission-page>
        </ak-tabs>`;
    }

    //#endregion
}

declare global {
    interface HTMLElementTagNameMap {
        "ak-endpoints-connector-applivery-view": AppliveryConnectorViewPage;
    }
}
