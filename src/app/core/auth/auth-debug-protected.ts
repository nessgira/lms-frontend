import {Component} from '@angular/core';

@Component({
  selector: 'app-auth-debug',
  template: `
    <p>Only logged in students can see this</p>
  `,
})
export class AuthDebugProtected {}
