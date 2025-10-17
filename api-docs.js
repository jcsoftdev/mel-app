
window.onload = function() {
  // Build a system
  let url = window.location.search.match(/url=([^&]+)/);
  if (url && url.length > 1) {
    url = decodeURIComponent(url[1]);
  } else {
    url = window.location.origin;
  }
  let options = {
  "swaggerDoc": {
    "openapi": "3.0.0",
    "paths": {
      "/": {
        "get": {
          "operationId": "AppController_getHello",
          "parameters": [],
          "responses": {
            "200": {
              "description": "Returns hello message",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "string"
                  }
                }
              }
            }
          },
          "summary": "Get hello message",
          "tags": [
            "app"
          ]
        }
      },
      "/google-drive/list": {
        "get": {
          "operationId": "GoogleDriveController_listFiles",
          "parameters": [
            {
              "name": "folderId",
              "required": false,
              "in": "query",
              "description": "Google Drive folder ID",
              "schema": {
                "example": "1l8QTyWaaGiYgoSqRYP17WxPa5NBX_1d_",
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Directory tree retrieved successfully",
              "content": {
                "application/json": {
                  "example": {
                    "id": "1l8QTyWaaGiYgoSqRYP17WxPa5NBX_1d_",
                    "name": "Root Folder",
                    "directories": [
                      {
                        "id": "1abc123",
                        "name": "Subfolder",
                        "directories": [],
                        "files": []
                      }
                    ],
                    "files": [
                      {
                        "id": "1def456",
                        "name": "document.pdf",
                        "mimeType": "application/pdf"
                      }
                    ]
                  }
                }
              }
            }
          },
          "summary": "Get directory tree for a folder",
          "tags": [
            "google-drive"
          ]
        }
      },
      "/google-drive/folders": {
        "get": {
          "operationId": "GoogleDriveController_getFolders",
          "parameters": [],
          "responses": {
            "200": {
              "description": "List of all folders",
              "content": {
                "application/json": {
                  "example": [
                    {
                      "id": "1abc123",
                      "name": "Documents",
                      "mimeType": "application/vnd.google-apps.folder"
                    },
                    {
                      "id": "1def456",
                      "name": "Images",
                      "mimeType": "application/vnd.google-apps.folder"
                    }
                  ]
                }
              }
            }
          },
          "summary": "Get all folders from Google Drive",
          "tags": [
            "google-drive"
          ]
        }
      },
      "/google-drive/all-files": {
        "get": {
          "operationId": "GoogleDriveController_getAllFiles",
          "parameters": [
            {
              "name": "folderId",
              "required": true,
              "in": "query",
              "description": "Google Drive folder ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "List of all files retrieved successfully",
              "content": {
                "application/json": {
                  "example": [
                    {
                      "id": "1abc123",
                      "name": "document.pdf",
                      "mimeType": "application/pdf",
                      "parents": [
                        "1parent123"
                      ]
                    },
                    {
                      "id": "1def456",
                      "name": "image.jpg",
                      "mimeType": "image/jpeg",
                      "parents": [
                        "1parent123"
                      ]
                    }
                  ]
                }
              }
            }
          },
          "summary": "Get all files recursively from a folder",
          "tags": [
            "google-drive"
          ]
        }
      },
      "/files/{id}": {
        "get": {
          "operationId": "FilesController_downloadFile",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Google Drive file ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "File downloaded successfully"
            },
            "404": {
              "description": "File not found"
            }
          },
          "summary": "Download a file from Google Drive",
          "tags": [
            "files"
          ]
        }
      },
      "/roles": {
        "post": {
          "operationId": "RolesController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateRoleDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Role created successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Role"
                  }
                }
              }
            },
            "400": {
              "description": "Bad request"
            }
          },
          "summary": "Create a new role",
          "tags": [
            "roles"
          ]
        },
        "get": {
          "operationId": "RolesController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": "List of all roles",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/Role"
                    }
                  }
                }
              }
            }
          },
          "summary": "Get all roles",
          "tags": [
            "roles"
          ]
        }
      },
      "/roles/{id}": {
        "get": {
          "operationId": "RolesController_findOne",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Role found",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Role"
                  }
                }
              }
            },
            "404": {
              "description": "Role not found"
            }
          },
          "summary": "Get a role by ID",
          "tags": [
            "roles"
          ]
        },
        "patch": {
          "operationId": "RolesController_update",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateRoleDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Role updated successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Role"
                  }
                }
              }
            },
            "404": {
              "description": "Role not found"
            }
          },
          "summary": "Update a role",
          "tags": [
            "roles"
          ]
        },
        "delete": {
          "operationId": "RolesController_remove",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Role deleted successfully"
            },
            "400": {
              "description": "Cannot delete admin role"
            },
            "404": {
              "description": "Role not found"
            }
          },
          "summary": "Delete a role",
          "tags": [
            "roles"
          ]
        }
      },
      "/roles/{id}/sections": {
        "get": {
          "operationId": "RolesController_getSectionPermissions",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Section permissions retrieved",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/SectionPermissionResponseDto"
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Role not found"
            }
          },
          "summary": "Get section permissions for a role",
          "tags": [
            "roles"
          ]
        },
        "post": {
          "operationId": "RolesController_addSectionsAccess",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "description": "Array of section IDs to grant access to",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "sectionIds": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      },
                      "description": "Array of section IDs"
                    }
                  },
                  "required": [
                    "sectionIds"
                  ]
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Section access granted",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/SectionPermissionResponseDto"
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Role or sections not found"
            }
          },
          "summary": "Grant multiple section access to role",
          "tags": [
            "roles"
          ]
        }
      },
      "/roles/{id}/sections/{sectionId}": {
        "post": {
          "operationId": "RolesController_addSectionAccess",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "sectionId",
              "required": true,
              "in": "path",
              "description": "Section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "201": {
              "description": "Section access granted",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/SectionPermissionResponseDto"
                  }
                }
              }
            },
            "404": {
              "description": "Role or section not found"
            }
          },
          "summary": "Grant section access to role",
          "tags": [
            "roles"
          ]
        },
        "delete": {
          "operationId": "RolesController_removeSectionAccess",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "sectionId",
              "required": true,
              "in": "path",
              "description": "Section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Section access revoked"
            },
            "404": {
              "description": "Role access not found"
            }
          },
          "summary": "Revoke section access from role",
          "tags": [
            "roles"
          ]
        }
      },
      "/roles/{id}/documents": {
        "get": {
          "operationId": "RolesController_getDocumentPermissions",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Document permissions retrieved",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/DocumentPermissionResponseDto"
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Role not found"
            }
          },
          "summary": "Get document permissions for a role",
          "tags": [
            "roles"
          ]
        }
      },
      "/roles/{id}/documents/{documentId}": {
        "post": {
          "operationId": "RolesController_addDocumentAccess",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "documentId",
              "required": true,
              "in": "path",
              "description": "Document ID",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "level",
              "required": false,
              "in": "query",
              "description": "Access level (default: read)",
              "schema": {}
            }
          ],
          "responses": {
            "201": {
              "description": "Document access granted",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/DocumentPermissionResponseDto"
                  }
                }
              }
            },
            "404": {
              "description": "Role or document not found"
            }
          },
          "summary": "Grant document access to role",
          "tags": [
            "roles"
          ]
        },
        "delete": {
          "operationId": "RolesController_removeDocumentAccess",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Role ID",
              "schema": {
                "type": "string"
              }
            },
            {
              "name": "documentId",
              "required": true,
              "in": "path",
              "description": "Document ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Document access revoked"
            },
            "404": {
              "description": "Role access not found"
            }
          },
          "summary": "Revoke document access from role",
          "tags": [
            "roles"
          ]
        }
      },
      "/users": {
        "post": {
          "operationId": "UsersController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateUserDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "User has been successfully created.",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/User"
                  }
                }
              }
            },
            "400": {
              "description": "Bad Request."
            }
          },
          "summary": "Create a new user",
          "tags": [
            "users"
          ]
        },
        "get": {
          "operationId": "UsersController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": "Return all users.",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/User"
                    }
                  }
                }
              }
            }
          },
          "summary": "Get all users",
          "tags": [
            "users"
          ]
        }
      },
      "/users/{id}": {
        "get": {
          "operationId": "UsersController_findOne",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "User ID (UUID)",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Return the user.",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/User"
                  }
                }
              }
            },
            "404": {
              "description": "User not found."
            }
          },
          "summary": "Get a user by id",
          "tags": [
            "users"
          ]
        },
        "patch": {
          "operationId": "UsersController_update",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "User ID (UUID)",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateUserDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "User has been successfully updated.",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/User"
                  }
                }
              }
            },
            "400": {
              "description": "Bad Request."
            },
            "404": {
              "description": "User not found."
            }
          },
          "summary": "Update a user",
          "tags": [
            "users"
          ]
        },
        "delete": {
          "operationId": "UsersController_remove",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "User ID (UUID)",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "User has been successfully deleted."
            },
            "400": {
              "description": "Cannot delete yourself."
            },
            "404": {
              "description": "User not found."
            }
          },
          "summary": "Delete a user",
          "tags": [
            "users"
          ]
        }
      },
      "/users/{id}/roles": {
        "patch": {
          "operationId": "UsersController_patchRoles",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "User ID (UUID)",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/PatchUserRolesDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "User roles have been successfully updated.",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/User"
                  }
                }
              }
            },
            "400": {
              "description": "Bad Request."
            },
            "404": {
              "description": "User not found."
            }
          },
          "summary": "Update user roles",
          "tags": [
            "users"
          ]
        }
      },
      "/users/sync": {
        "post": {
          "operationId": "UsersController_sync",
          "parameters": [
            {
              "name": "folderId",
              "required": false,
              "in": "query",
              "description": "Google Drive folder ID to sync from",
              "schema": {
                "example": "1l8QTyWaaGiYgoSqRYP17WxPa5NBX_1d_",
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Sync completed successfully."
            },
            "400": {
              "description": "Bad Request."
            },
            "500": {
              "description": "Internal Server Error."
            }
          },
          "summary": "Sync data from Google Drive",
          "tags": [
            "users"
          ]
        }
      },
      "/forms": {
        "post": {
          "operationId": "FormsController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateFormDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Form created",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/FormResponseDto"
                  }
                }
              }
            },
            "400": {
              "description": "Invalid input"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Create a form",
          "tags": [
            "forms"
          ]
        },
        "get": {
          "operationId": "FormsController_findAll",
          "parameters": [],
          "responses": {
            "200": {
              "description": "List of forms",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/FormListResponseDto"
                    }
                  }
                }
              }
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get all forms",
          "tags": [
            "forms"
          ]
        }
      },
      "/forms/{id}": {
        "get": {
          "operationId": "FormsController_findOne",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Form",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/FormResponseDto"
                  }
                }
              }
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get a form by id",
          "tags": [
            "forms"
          ]
        },
        "patch": {
          "operationId": "FormsController_update",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateFormDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Updated form",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/FormResponseDto"
                  }
                }
              }
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Update a form",
          "tags": [
            "forms"
          ]
        },
        "delete": {
          "operationId": "FormsController_remove",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Form deleted"
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Delete a form",
          "tags": [
            "forms"
          ]
        }
      },
      "/forms/{id}/toggle-active": {
        "patch": {
          "operationId": "FormsController_toggleActive",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Toggled active state"
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Toggle a form active state",
          "tags": [
            "forms"
          ]
        }
      },
      "/forms/{id}/submissions": {
        "get": {
          "operationId": "FormsController_getSubmissions",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Form submissions",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/FormSubmissionResponseDto"
                    }
                  }
                }
              }
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get submissions for a form",
          "tags": [
            "forms"
          ]
        }
      },
      "/forms/{id}/submissions/csv": {
        "get": {
          "operationId": "FormsController_downloadSubmissionsCsv",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "CSV file downloaded"
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Download form submissions as CSV",
          "tags": [
            "forms"
          ]
        }
      },
      "/form-submissions": {
        "post": {
          "operationId": "FormSubmissionController_submitForm",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "multipart/form-data": {
                "schema": {
                  "$ref": "#/components/schemas/SubmitFormDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Form submitted successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/FormSubmissionResponseDto"
                  }
                }
              }
            },
            "400": {
              "description": "Invalid form data"
            },
            "404": {
              "description": "Form not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Submit a form with optional file uploads",
          "tags": [
            "Form Submissions"
          ]
        }
      },
      "/form-submissions/form/{formId}/my": {
        "get": {
          "operationId": "FormSubmissionController_getMySubmission",
          "parameters": [
            {
              "name": "formId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Form submission retrieved successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/FormSubmissionResponseDto"
                  }
                }
              }
            },
            "401": {
              "description": "Unauthorized"
            },
            "404": {
              "description": "Submission not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get the authenticated user's latest submission for a form",
          "tags": [
            "Form Submissions"
          ]
        }
      },
      "/form-submissions/form/{formId}": {
        "get": {
          "operationId": "FormSubmissionController_getFormSubmissions",
          "parameters": [
            {
              "name": "formId",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": ""
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get all submissions for a form",
          "tags": [
            "Form Submissions"
          ]
        }
      },
      "/form-submissions/{id}": {
        "delete": {
          "operationId": "FormSubmissionController_deleteSubmission",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Form submission deleted successfully"
            },
            "401": {
              "description": "Unauthorized"
            },
            "404": {
              "description": "Form submission not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Delete a form submission",
          "tags": [
            "Form Submissions"
          ]
        },
        "put": {
          "operationId": "FormSubmissionController_updateSubmission",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "multipart/form-data": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateFormSubmissionDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Form submission updated successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/FormSubmissionResponseDto"
                  }
                }
              }
            },
            "400": {
              "description": "Invalid form data"
            },
            "401": {
              "description": "Unauthorized"
            },
            "404": {
              "description": "Form submission not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Update a form submission",
          "tags": [
            "Form Submissions"
          ]
        }
      },
      "/auth/register": {
        "post": {
          "operationId": "AuthController_register",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/RegisterDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "User successfully registered",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/AuthResponseDto"
                  }
                }
              }
            },
            "400": {
              "description": "Bad request"
            },
            "409": {
              "description": "User already exists"
            }
          },
          "summary": "Register a new user",
          "tags": [
            "auth"
          ]
        }
      },
      "/auth/login": {
        "post": {
          "operationId": "AuthController_login",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/LoginDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "User successfully logged in",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/AuthResponseDto"
                  }
                }
              }
            },
            "401": {
              "description": "Invalid credentials"
            }
          },
          "summary": "Login user",
          "tags": [
            "auth"
          ]
        }
      },
      "/auth/profile": {
        "get": {
          "operationId": "AuthController_getProfile",
          "parameters": [],
          "responses": {
            "200": {
              "description": "User profile retrieved successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/ProfileResponseDto"
                  }
                }
              }
            },
            "401": {
              "description": "Unauthorized"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get user profile",
          "tags": [
            "auth"
          ]
        }
      },
      "/sections": {
        "post": {
          "operationId": "SectionsController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateSectionDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Section created successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Section"
                  }
                }
              }
            },
            "400": {
              "description": "Bad request"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Create a new section",
          "tags": [
            "sections"
          ]
        },
        "get": {
          "operationId": "SectionsController_findAll",
          "parameters": [
            {
              "name": "parentId",
              "required": false,
              "in": "query",
              "description": "Filter by parent section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Sections retrieved successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/Section"
                    }
                  }
                }
              }
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get all sections",
          "tags": [
            "sections"
          ]
        }
      },
      "/sections/tree": {
        "get": {
          "operationId": "SectionsController_getSectionTree",
          "parameters": [],
          "responses": {
            "200": {
              "description": "Section tree",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/SectionTreeResponseDto"
                    }
                  }
                }
              }
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get section tree",
          "tags": [
            "sections"
          ]
        }
      },
      "/sections/{id}": {
        "get": {
          "operationId": "SectionsController_findOne",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Section retrieved successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Section"
                  }
                }
              }
            },
            "404": {
              "description": "Section not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get a section by ID",
          "tags": [
            "sections"
          ]
        },
        "patch": {
          "operationId": "SectionsController_update",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateSectionDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Section updated successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Section"
                  }
                }
              }
            },
            "404": {
              "description": "Section not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Update a section",
          "tags": [
            "sections"
          ]
        },
        "delete": {
          "operationId": "SectionsController_remove",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Section deleted successfully"
            },
            "404": {
              "description": "Section not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Delete a section",
          "tags": [
            "sections"
          ]
        }
      },
      "/documents": {
        "post": {
          "operationId": "DocumentsController_create",
          "parameters": [],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/CreateDocumentDto"
                }
              }
            }
          },
          "responses": {
            "201": {
              "description": "Document created successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Document"
                  }
                }
              }
            },
            "400": {
              "description": "Invalid input data"
            },
            "404": {
              "description": "Section not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Create a new document",
          "tags": [
            "documents"
          ]
        },
        "get": {
          "operationId": "DocumentsController_findAll",
          "parameters": [
            {
              "name": "sectionId",
              "required": false,
              "in": "query",
              "description": "Filter documents by section ID",
              "schema": {
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "List of documents retrieved successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/Document"
                    }
                  }
                }
              }
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get all documents",
          "tags": [
            "documents"
          ]
        }
      },
      "/documents/{id}": {
        "get": {
          "operationId": "DocumentsController_findOne",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Document ID",
              "schema": {
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Document retrieved successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Document"
                  }
                }
              }
            },
            "404": {
              "description": "Document not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Get a document by ID",
          "tags": [
            "documents"
          ]
        },
        "patch": {
          "operationId": "DocumentsController_update",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Document ID",
              "schema": {
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "type": "string"
              }
            }
          ],
          "requestBody": {
            "required": true,
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/UpdateDocumentDto"
                }
              }
            }
          },
          "responses": {
            "200": {
              "description": "Document updated successfully",
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/Document"
                  }
                }
              }
            },
            "400": {
              "description": "Invalid input data"
            },
            "404": {
              "description": "Document not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Update a document",
          "tags": [
            "documents"
          ]
        },
        "delete": {
          "operationId": "DocumentsController_remove",
          "parameters": [
            {
              "name": "id",
              "required": true,
              "in": "path",
              "description": "Document ID",
              "schema": {
                "example": "550e8400-e29b-41d4-a716-446655440000",
                "type": "string"
              }
            }
          ],
          "responses": {
            "200": {
              "description": "Document deleted successfully"
            },
            "404": {
              "description": "Document not found"
            }
          },
          "security": [
            {
              "JWT-auth": []
            }
          ],
          "summary": "Delete a document",
          "tags": [
            "documents"
          ]
        }
      }
    },
    "info": {
      "title": "API Documentation",
      "description": "The API description",
      "version": "1.0",
      "contact": {}
    },
    "tags": [],
    "servers": [],
    "components": {
      "securitySchemes": {
        "JWT-auth": {
          "scheme": "bearer",
          "bearerFormat": "JWT",
          "type": "http",
          "name": "JWT",
          "description": "Enter JWT token",
          "in": "header"
        }
      },
      "schemas": {
        "CreateRoleDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "The name of the role",
              "example": "Admin"
            }
          },
          "required": [
            "name"
          ]
        },
        "Role": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the role",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "name": {
              "type": "string",
              "description": "The name of the role",
              "example": "Admin"
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "The date and time when the role was created",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "userRoles": {
              "type": "array",
              "description": "Users assigned to this role",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440001"
                  },
                  "userId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440002"
                  },
                  "roleId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  }
                }
              }
            },
            "sectionAccess": {
              "type": "array",
              "description": "Section access permissions for this role",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440003"
                  },
                  "roleId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "sectionId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440004"
                  }
                }
              }
            },
            "documentAccess": {
              "type": "array",
              "description": "Document access permissions for this role",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440005"
                  },
                  "roleId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "documentId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440006"
                  }
                }
              }
            }
          },
          "required": [
            "id",
            "name",
            "createdAt"
          ]
        },
        "UpdateRoleDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "The name of the role",
              "example": "Admin"
            }
          }
        },
        "SectionPermissionResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the section access record",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "roleId": {
              "type": "string",
              "description": "The role ID that has access",
              "example": "550e8400-e29b-41d4-a716-446655440001"
            },
            "sectionId": {
              "type": "string",
              "description": "The section ID being accessed",
              "example": "550e8400-e29b-41d4-a716-446655440002"
            },
            "role": {
              "type": "object",
              "description": "The role details",
              "properties": {
                "id": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440001"
                },
                "name": {
                  "type": "string",
                  "example": "Admin"
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time"
                }
              }
            },
            "section": {
              "type": "object",
              "description": "The section details",
              "properties": {
                "id": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440002"
                },
                "name": {
                  "type": "string",
                  "example": "Introduction"
                },
                "parentId": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440003"
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time"
                }
              }
            }
          },
          "required": [
            "id",
            "roleId",
            "sectionId",
            "role",
            "section"
          ]
        },
        "DocumentPermissionResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the document access record",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "roleId": {
              "type": "string",
              "description": "The role ID that has access",
              "example": "550e8400-e29b-41d4-a716-446655440001"
            },
            "documentId": {
              "type": "string",
              "description": "The document ID being accessed",
              "example": "550e8400-e29b-41d4-a716-446655440002"
            },
            "role": {
              "type": "object",
              "description": "The role details",
              "properties": {
                "id": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440001"
                },
                "name": {
                  "type": "string",
                  "example": "Admin"
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time"
                }
              }
            },
            "document": {
              "type": "object",
              "description": "The document details",
              "properties": {
                "id": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440002"
                },
                "name": {
                  "type": "string",
                  "example": "Document 1"
                },
                "sectionId": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440003"
                },
                "createdAt": {
                  "type": "string",
                  "format": "date-time"
                }
              }
            }
          },
          "required": [
            "id",
            "roleId",
            "documentId",
            "role",
            "document"
          ]
        },
        "CreateUserDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "The name of the user",
              "example": "John Doe"
            },
            "email": {
              "type": "string",
              "description": "The email address of the user",
              "example": "john.doe@example.com"
            },
            "password": {
              "type": "string",
              "description": "The password for the user account",
              "example": "securePassword123"
            },
            "roleIds": {
              "description": "Array of role IDs to assign to the user",
              "example": [
                "550e8400-e29b-41d4-a716-446655440000"
              ],
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          "required": [
            "name",
            "email",
            "password"
          ]
        },
        "User": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the user",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "name": {
              "type": "string",
              "description": "The name of the user",
              "example": "John Doe"
            },
            "email": {
              "type": "string",
              "description": "The email address of the user",
              "example": "john.doe@example.com"
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "The date and time when the user was created",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "roles": {
              "type": "array",
              "description": "The roles assigned to the user",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440001"
                  },
                  "userId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "roleId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440002"
                  },
                  "role": {
                    "type": "object",
                    "properties": {
                      "id": {
                        "type": "string",
                        "example": "550e8400-e29b-41d4-a716-446655440002"
                      },
                      "name": {
                        "type": "string",
                        "example": "Admin"
                      },
                      "createdAt": {
                        "type": "string",
                        "format": "date-time"
                      }
                    }
                  }
                }
              }
            }
          },
          "required": [
            "id",
            "name",
            "email",
            "createdAt"
          ]
        },
        "UpdateUserDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "The name of the user",
              "example": "John Doe"
            },
            "email": {
              "type": "string",
              "description": "The email address of the user",
              "example": "john.doe@example.com"
            },
            "password": {
              "type": "string",
              "description": "The password for the user account",
              "example": "securePassword123"
            },
            "roleIds": {
              "description": "Array of role IDs to assign to the user",
              "example": [
                "550e8400-e29b-41d4-a716-446655440000"
              ],
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          }
        },
        "PatchUserRolesDto": {
          "type": "object",
          "properties": {
            "roleIds": {
              "description": "Array of role IDs to assign to the user",
              "example": [
                "550e8400-e29b-41d4-a716-446655440000",
                "6ba7b810-9dad-11d1-80b4-00c04fd430c8"
              ],
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          "required": [
            "roleIds"
          ]
        },
        "CreateFormFieldDto": {
          "type": "object",
          "properties": {
            "label": {
              "type": "string",
              "description": "Field label displayed to users",
              "example": "Full Name",
              "maxLength": 255
            },
            "fieldType": {
              "type": "string",
              "description": "Type of form field",
              "enum": [
                "SELECT",
                "INPUT_TEXT",
                "INPUT_FILE",
                "INPUT_DATE"
              ],
              "example": "INPUT_TEXT"
            },
            "isRequired": {
              "type": "boolean",
              "description": "Whether this field is required",
              "example": true
            },
            "options": {
              "description": "Options for select/radio fields",
              "example": [
                "Option 1",
                "Option 2",
                "Option 3"
              ],
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "validation": {
              "type": "object",
              "description": "Validation rules for the field. For date fields, use minDate and maxDate in YYYY-MM-DD format",
              "example": {
                "minLength": 2,
                "maxLength": 100,
                "minDate": "2024-01-01",
                "maxDate": "2024-12-31"
              }
            }
          },
          "required": [
            "label",
            "fieldType",
            "isRequired"
          ]
        },
        "CreateFormDto": {
          "type": "object",
          "properties": {
            "title": {
              "type": "string",
              "description": "Form title",
              "example": "Contact Form",
              "maxLength": 255
            },
            "description": {
              "type": "string",
              "description": "Form description",
              "example": "A simple contact form for customer inquiries",
              "maxLength": 1000
            },
            "isActive": {
              "type": "boolean",
              "description": "Whether the form is active",
              "example": true,
              "default": true
            },
            "fields": {
              "description": "Form fields configuration",
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/CreateFormFieldDto"
              }
            },
            "driveId": {
              "type": "string",
              "description": "Drive folder ID",
              "example": "drive123abc"
            }
          },
          "required": [
            "title",
            "fields",
            "driveId"
          ]
        },
        "FormFieldResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "Field unique identifier",
              "example": "field123"
            },
            "label": {
              "type": "string",
              "description": "Field label",
              "example": "Full Name"
            },
            "fieldType": {
              "type": "string",
              "description": "Field type",
              "enum": [
                "SELECT",
                "INPUT_TEXT",
                "INPUT_FILE",
                "INPUT_DATE"
              ],
              "example": "INPUT_TEXT"
            },
            "isRequired": {
              "type": "boolean",
              "description": "Whether the field is required",
              "example": true
            },
            "options": {
              "description": "Field options for select/radio fields",
              "example": [
                "Option 1",
                "Option 2"
              ],
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "validation": {
              "type": "object",
              "description": "Field validation rules",
              "example": {
                "minLength": 2,
                "maxLength": 100
              }
            },
            "order": {
              "type": "number",
              "description": "Field display order",
              "example": 0
            }
          },
          "required": [
            "id",
            "label",
            "fieldType",
            "isRequired",
            "order"
          ]
        },
        "FormResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "Form unique identifier",
              "example": "clp123abc456def789"
            },
            "title": {
              "type": "string",
              "description": "Form title",
              "example": "Contact Form"
            },
            "description": {
              "type": "string",
              "description": "Form description",
              "example": "A simple contact form"
            },
            "isActive": {
              "type": "boolean",
              "description": "Whether the form is active",
              "example": true
            },
            "driveId": {
              "type": "string",
              "description": "Google Drive folder ID",
              "example": "drive123abc"
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "Form creation timestamp",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "updatedAt": {
              "format": "date-time",
              "type": "string",
              "description": "Form last update timestamp",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "fields": {
              "description": "Form fields",
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/FormFieldResponseDto"
              }
            }
          },
          "required": [
            "id",
            "title",
            "isActive",
            "createdAt",
            "updatedAt",
            "fields"
          ]
        },
        "FormListResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "Form unique identifier",
              "example": "clp123abc456def789"
            },
            "title": {
              "type": "string",
              "description": "Form title",
              "example": "Contact Form"
            },
            "description": {
              "type": "string",
              "description": "Form description",
              "example": "A simple contact form"
            },
            "isActive": {
              "type": "boolean",
              "description": "Whether the form is active",
              "example": true
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "Form creation timestamp",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "updatedAt": {
              "format": "date-time",
              "type": "string",
              "description": "Form last update timestamp",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "_count": {
              "type": "object",
              "description": "Form statistics",
              "example": {
                "submissions": 25
              }
            }
          },
          "required": [
            "id",
            "title",
            "isActive",
            "createdAt",
            "updatedAt",
            "_count"
          ]
        },
        "UpdateFormDto": {
          "type": "object",
          "properties": {}
        },
        "FormSubmissionFieldResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "Submission field unique identifier",
              "example": "subfield123"
            },
            "fieldId": {
              "type": "string",
              "description": "Form field identifier",
              "example": "field123"
            },
            "value": {
              "type": "string",
              "description": "Submitted value",
              "example": "John Doe"
            },
            "field": {
              "type": "object",
              "description": "Field metadata",
              "example": {
                "id": "field123",
                "label": "Full Name",
                "fieldType": "INPUT_TEXT"
              }
            }
          },
          "required": [
            "id",
            "fieldId",
            "field"
          ]
        },
        "FileMetadataResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "File metadata unique identifier",
              "example": "file123"
            },
            "fieldId": {
              "type": "string",
              "description": "Form field identifier",
              "example": "field789"
            },
            "fileName": {
              "type": "string",
              "description": "Original file name",
              "example": "resume.pdf"
            },
            "fileSize": {
              "type": "number",
              "description": "File size in bytes",
              "example": 1024000
            },
            "mimeType": {
              "type": "string",
              "description": "File MIME type",
              "example": "application/pdf"
            },
            "driveFileId": {
              "type": "string",
              "description": "Google Drive file identifier",
              "example": "drive_file_123"
            },
            "uploadedAt": {
              "format": "date-time",
              "type": "string",
              "description": "File upload timestamp",
              "example": "2024-01-15T14:30:00.000Z"
            },
            "base64Content": {
              "type": "string",
              "description": "Base64 encoded file content",
              "example": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
            }
          },
          "required": [
            "id",
            "fieldId",
            "fileName",
            "fileSize",
            "mimeType",
            "uploadedAt"
          ]
        },
        "FormSubmissionResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "Submission unique identifier",
              "example": "sub123abc456def789"
            },
            "formId": {
              "type": "string",
              "description": "Form identifier",
              "example": "clp123abc456def789"
            },
            "submittedAt": {
              "format": "date-time",
              "type": "string",
              "description": "Submission timestamp",
              "example": "2024-01-15T14:30:00.000Z"
            },
            "fields": {
              "description": "Submitted field values",
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/FormSubmissionFieldResponseDto"
              }
            },
            "files": {
              "description": "Uploaded files metadata",
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/FileMetadataResponseDto"
              }
            }
          },
          "required": [
            "id",
            "formId",
            "submittedAt",
            "fields",
            "files"
          ]
        },
        "SubmitFormFieldDto": {
          "type": "object",
          "properties": {
            "fieldId": {
              "type": "string",
              "description": "Form field identifier",
              "example": "field123"
            },
            "value": {
              "type": "string",
              "description": "Field value submitted by user",
              "example": "John Doe"
            }
          },
          "required": [
            "fieldId"
          ]
        },
        "SubmitFormDto": {
          "type": "object",
          "properties": {
            "formId": {
              "type": "string",
              "description": "Form identifier",
              "example": "fa99b0e8-09f6-4d8b-91b2-a734c727ccdd"
            },
            "fields": {
              "description": "Form field submissions",
              "example": [
                {
                  "fieldId": "09ae449b-3055-4546-bd6d-a74f3839bc76",
                  "value": "John Doe"
                }
              ],
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/SubmitFormFieldDto"
              }
            },
            "ipAddress": {
              "type": "string",
              "description": "Client IP address (automatically captured)",
              "example": "192.168.1.1"
            },
            "userAgent": {
              "type": "string",
              "description": "Client user agent (automatically captured)",
              "example": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
            }
          },
          "required": [
            "formId",
            "fields"
          ]
        },
        "UpdateFormSubmissionDto": {
          "type": "object",
          "properties": {
            "fields": {
              "description": "Form field submissions",
              "example": [
                {
                  "fieldId": "09ae449b-3055-4546-bd6d-a74f3839bc76",
                  "value": "John Doe"
                }
              ],
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/SubmitFormFieldDto"
              }
            }
          },
          "required": [
            "fields"
          ]
        },
        "RegisterDto": {
          "type": "object",
          "properties": {
            "email": {
              "type": "string",
              "description": "User email address",
              "example": "jc@dev.com"
            },
            "password": {
              "type": "string",
              "description": "User password",
              "example": "Asdfgh@1",
              "minLength": 6
            },
            "firstName": {
              "type": "string",
              "description": "User first name",
              "example": "John"
            },
            "lastName": {
              "type": "string",
              "description": "User last name",
              "example": "Doe"
            }
          },
          "required": [
            "email",
            "password"
          ]
        },
        "AuthResponseDto": {
          "type": "object",
          "properties": {
            "access_token": {
              "type": "string",
              "description": "JWT access token",
              "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            },
            "user": {
              "type": "object",
              "description": "User information"
            }
          },
          "required": [
            "access_token",
            "user"
          ]
        },
        "LoginDto": {
          "type": "object",
          "properties": {
            "email": {
              "type": "string",
              "description": "User email address",
              "example": "jc@dev.com"
            },
            "password": {
              "type": "string",
              "description": "User password",
              "example": "Asdfgh@1",
              "minLength": 6
            }
          },
          "required": [
            "email",
            "password"
          ]
        },
        "ProfileResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "User ID",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "email": {
              "type": "string",
              "description": "User email address",
              "example": "user@example.com"
            },
            "firstName": {
              "type": "string",
              "description": "User first name",
              "example": "John"
            },
            "lastName": {
              "type": "string",
              "description": "User last name",
              "example": "Doe"
            },
            "roles": {
              "description": "User roles",
              "example": [
                "USER",
                "ADMIN"
              ],
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "Account creation date",
              "example": "2024-01-01T00:00:00.000Z"
            },
            "updatedAt": {
              "format": "date-time",
              "type": "string",
              "description": "Last update date",
              "example": "2024-01-01T00:00:00.000Z"
            }
          },
          "required": [
            "id",
            "email",
            "roles",
            "createdAt",
            "updatedAt"
          ]
        },
        "CreateSectionDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "The name of the section",
              "example": "Marketing Documents"
            },
            "parentId": {
              "type": "string",
              "description": "The ID of the parent section (for nested sections)",
              "example": "123e4567-e89b-12d3-a456-426614174000"
            },
            "driveId": {
              "type": "string",
              "description": "Google Drive folder ID for synchronization",
              "example": "1l8QTyWaaGiYgoSqRYP17WxPa5NBX_1d_"
            }
          },
          "required": [
            "name"
          ]
        },
        "Section": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the section",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "name": {
              "type": "string",
              "description": "The name of the section",
              "example": "Introduction"
            },
            "parentId": {
              "type": "string",
              "description": "The parent section ID if this is a subsection",
              "example": "550e8400-e29b-41d4-a716-446655440001"
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "The date and time when the section was created",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "children": {
              "type": "array",
              "description": "Child sections (subsections)",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440002"
                  },
                  "name": {
                    "type": "string",
                    "example": "Subsection 1"
                  },
                  "parentId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "createdAt": {
                    "type": "string",
                    "format": "date-time"
                  }
                }
              }
            },
            "documents": {
              "type": "array",
              "description": "Documents within this section",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440003"
                  },
                  "name": {
                    "type": "string",
                    "example": "Document 1"
                  },
                  "sectionId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "createdAt": {
                    "type": "string",
                    "format": "date-time"
                  }
                }
              }
            },
            "roleAccess": {
              "type": "array",
              "description": "Role access permissions for this section",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440004"
                  },
                  "roleId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440005"
                  },
                  "sectionId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  }
                }
              }
            }
          },
          "required": [
            "id",
            "name",
            "createdAt"
          ]
        },
        "SectionTreeResponseDto": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the section",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "name": {
              "type": "string",
              "description": "The name of the section",
              "example": "Introduction"
            },
            "parentId": {
              "type": "string",
              "description": "The parent section ID if this is a subsection",
              "example": "550e8400-e29b-41d4-a716-446655440001"
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "The date and time when the section was created",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "children": {
              "type": "array",
              "description": "Child sections (subsections) in a tree structure",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440002"
                  },
                  "name": {
                    "type": "string",
                    "example": "Subsection 1"
                  },
                  "parentId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "createdAt": {
                    "type": "string",
                    "format": "date-time"
                  },
                  "children": {
                    "type": "array",
                    "items": {
                      "$ref": "#/components/schemas/SectionTreeResponseDto"
                    }
                  },
                  "documents": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "550e8400-e29b-41d4-a716-446655440003"
                        },
                        "name": {
                          "type": "string",
                          "example": "Document 1"
                        },
                        "sectionId": {
                          "type": "string",
                          "example": "550e8400-e29b-41d4-a716-446655440000"
                        },
                        "createdAt": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            },
            "documents": {
              "type": "array",
              "description": "Documents within this section",
              "items": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440003"
                  },
                  "name": {
                    "type": "string",
                    "example": "Document 1"
                  },
                  "sectionId": {
                    "type": "string",
                    "example": "550e8400-e29b-41d4-a716-446655440000"
                  },
                  "createdAt": {
                    "type": "string",
                    "format": "date-time"
                  }
                }
              }
            }
          },
          "required": [
            "id",
            "name",
            "createdAt"
          ]
        },
        "UpdateSectionDto": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string",
              "description": "The updated name of the section",
              "example": "Updated Marketing Documents"
            },
            "parentId": {
              "type": "string",
              "description": "The updated parent section ID (for moving sections)",
              "example": "123e4567-e89b-12d3-a456-426614174000"
            },
            "driveId": {
              "type": "string",
              "description": "Google Drive folder ID for synchronization",
              "example": "1l8QTyWaaGiYgoSqRYP17WxPa5NBX_1d_"
            }
          }
        },
        "CreateDocumentDto": {
          "type": "object",
          "properties": {
            "title": {
              "type": "string",
              "description": "The title of the document",
              "example": "Project Requirements Document"
            },
            "url": {
              "type": "string",
              "description": "The URL of the document",
              "example": "https://docs.google.com/document/d/1234567890"
            },
            "sectionId": {
              "type": "string",
              "description": "The ID of the section this document belongs to",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "driveId": {
              "type": "string",
              "description": "Google Drive file ID for synchronization",
              "example": "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
            }
          },
          "required": [
            "title",
            "url",
            "sectionId"
          ]
        },
        "Document": {
          "type": "object",
          "properties": {
            "id": {
              "type": "string",
              "description": "The unique identifier of the document",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "title": {
              "type": "string",
              "description": "The title of the document",
              "example": "Project Requirements Document"
            },
            "url": {
              "type": "string",
              "description": "The URL of the document",
              "example": "https://docs.google.com/document/d/1234567890"
            },
            "sectionId": {
              "type": "string",
              "description": "The ID of the section this document belongs to",
              "example": "550e8400-e29b-41d4-a716-446655440000"
            },
            "createdAt": {
              "format": "date-time",
              "type": "string",
              "description": "The date and time when the document was created",
              "example": "2024-01-15T10:30:00.000Z"
            },
            "section": {
              "type": "object",
              "description": "The section this document belongs to",
              "properties": {
                "id": {
                  "type": "string",
                  "example": "550e8400-e29b-41d4-a716-446655440000"
                },
                "name": {
                  "type": "string",
                  "example": "Marketing Documents"
                }
              }
            }
          },
          "required": [
            "id",
            "title",
            "url",
            "sectionId",
            "createdAt",
            "section"
          ]
        },
        "UpdateDocumentDto": {
          "type": "object",
          "properties": {}
        }
      }
    }
  },
  "customOptions": {}
};
  url = options.swaggerUrl || url
  let urls = options.swaggerUrls
  let customOptions = options.customOptions
  let spec1 = options.swaggerDoc
  let swaggerOptions = {
    spec: spec1,
    url: url,
    urls: urls,
    dom_id: '#swagger-ui',
    deepLinking: true,
    presets: [
      SwaggerUIBundle.presets.apis,
      SwaggerUIStandalonePreset
    ],
    plugins: [
      SwaggerUIBundle.plugins.DownloadUrl
    ],
    layout: "StandaloneLayout"
  }
  for (let attrname in customOptions) {
    swaggerOptions[attrname] = customOptions[attrname];
  }
  let ui = SwaggerUIBundle(swaggerOptions)

  if (customOptions.initOAuth) {
    ui.initOAuth(customOptions.initOAuth)
  }

  if (customOptions.authAction) {
    ui.authActions.authorize(customOptions.authAction)
  }
  
  window.ui = ui
}