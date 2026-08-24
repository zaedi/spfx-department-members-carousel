import * as React from 'react';
import * as ReactDom from 'react-dom';

import { Version } from '@microsoft/sp-core-library';

import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField,
  PropertyPaneSlider
} from '@microsoft/sp-property-pane';

import { BaseClientSideWebPart } from '@microsoft/sp-webpart-base';
import { IReadonlyTheme } from '@microsoft/sp-component-base';

import * as strings from 'DepartmentMembersCarouselWebPartStrings';

import DepartmentMembersCarousel from './components/DepartmentMembersCarousel';

import {
  IDepartmentMembersCarouselProps
} from './components/IDepartmentMembersCarouselProps';

import { MemberService } from './services/MemberService';
import { ServiceFactory } from './services/ServiceFactory';


export interface IDepartmentMembersCarouselWebPartProps {
  description: string;
  department: string;
  backgroundColor: string;
  membersPerPage: number;
}


export default class DepartmentMembersCarouselWebPart
  extends BaseClientSideWebPart<IDepartmentMembersCarouselWebPartProps> {

  private _isDarkTheme: boolean = false;

  private _environmentMessage: string = '';

  private _memberService!: MemberService;


public render(): void {

  console.log(
    "[DepartmentMembersCarousel] WebPart properties:",
    {
      description: this.properties.description,
      department: this.properties.department,
      backgroundColor: this.properties.backgroundColor,
      membersPerPage: this.properties.membersPerPage
    }
  );

  const element:
    React.ReactElement<IDepartmentMembersCarouselProps> =
      React.createElement(
        DepartmentMembersCarousel,
        {
          description:
            this.properties.description ||
            "Department Members",

          department:
            this.properties.department ||
            "",

          backgroundColor:
            this.properties.backgroundColor ||
            "#1B1B1B",

          membersPerPage:
            this.properties.membersPerPage || 7,

          memberService:
            this._memberService
        }
      );

  ReactDom.render(
    element,
    this.domElement
  );
}


  protected async onInit(): Promise<void> {

  console.log(
    "[DepartmentMembersCarousel] Initializing..."
  );

  this._memberService =
    ServiceFactory.createMemberService(
      this.context
    );

  console.log(
    "[DepartmentMembersCarousel] MemberService initialized"
  );

  this._environmentMessage =
    await this._getEnvironmentMessage();
}

  private _getEnvironmentMessage(): Promise<string> {

    if (!!this.context.sdks.microsoftTeams) {

      return this.context.sdks.microsoftTeams
        .teamsJs
        .app
        .getContext()
        .then(context => {

          let environmentMessage: string = '';

          switch (context.app.host.name) {

            case 'Office':

              environmentMessage =
                this.context.isServedFromLocalhost
                  ? strings.AppLocalEnvironmentOffice
                  : strings.AppOfficeEnvironment;

              break;

            case 'Outlook':

              environmentMessage =
                this.context.isServedFromLocalhost
                  ? strings.AppLocalEnvironmentOutlook
                  : strings.AppOutlookEnvironment;

              break;

            case 'Teams':
            case 'TeamsModern':

              environmentMessage =
                this.context.isServedFromLocalhost
                  ? strings.AppLocalEnvironmentTeams
                  : strings.AppTeamsTabEnvironment;

              break;

            default:

              environmentMessage =
                strings.UnknownEnvironment;
          }

          return environmentMessage;
        });
    }

    return Promise.resolve(
      this.context.isServedFromLocalhost
        ? strings.AppLocalEnvironmentSharePoint
        : strings.AppSharePointEnvironment
    );
  }

  protected onPropertyPaneFieldChanged(
    propertyPath: string,
    oldValue: unknown,
    newValue: unknown
  ): void {

    super.onPropertyPaneFieldChanged(
      propertyPath,
      oldValue,
      newValue
    );

    this.render();
  }
  
  protected onThemeChanged(
    currentTheme: IReadonlyTheme | undefined
  ): void {

    if (!currentTheme) {
      return;
    }

    this._isDarkTheme =
      !!currentTheme.isInverted;

    const {
      semanticColors
    } = currentTheme;

    if (semanticColors) {

      this.domElement.style.setProperty(
        '--bodyText',
        semanticColors.bodyText || null
      );

      this.domElement.style.setProperty(
        '--link',
        semanticColors.link || null
      );

      this.domElement.style.setProperty(
        '--linkHovered',
        semanticColors.linkHovered || null
      );
    }
  }


  protected onDispose(): void {

    ReactDom.unmountComponentAtNode(
      this.domElement
    );
  }


  protected get dataVersion(): Version {

    return Version.parse('1.0');
  }


    protected getPropertyPaneConfiguration():
      IPropertyPaneConfiguration {

      return {
        pages: [

          {
            header: {
              description:
                "Configure the Department Members carousel."
            },

            groups: [

              {
                groupName:
                  "Department Members",

                groupFields: [

                  PropertyPaneTextField(
                    "description",
                    {
                      label: "Heading",
                      description:
                        "Text displayed above the member carousel.",
                      value:
                        "Department Members"
                    }
                  ),

                  PropertyPaneTextField(
                    "department",
                    {
                      label: "Department",
                      description:
                        "Must match the Microsoft 365 Department attribute.",
                      placeholder:
                        "Example: Technology System & Operations"
                    }
                  ),

                  PropertyPaneTextField(
                    "backgroundColor",
                    {
                      label: "Background Color",
                      description:
                        "Enter a HEX color. Example: #1B1B1B",
                      placeholder: "#1B1B1B"
                    }
                  ),

                  PropertyPaneSlider(
                    "membersPerPage",
                    {
                      label:
                        "Members Per Page",

                      min:
                        3,

                      max:
                        12,

                      step:
                        1,

                      value:
                        this.properties.membersPerPage ||
                        7,

                      showValue:
                        true
                    }
                  )

                ]
              }

            ]
          }

        ]
      };
    }
}