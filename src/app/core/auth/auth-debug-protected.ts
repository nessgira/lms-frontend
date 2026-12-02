import {Component} from '@angular/core';

@Component({
  selector: 'app-auth-debug',
  template: `
    <p>Only logged in users can see this temporary page</p>
  `,
})
export class AuthDebugProtected {}
