package com.cosmos.backend.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class WebController {

    @RequestMapping({
            "/",
            "/{path:^(?!api|static|assets|textures|favicon\\.ico|index\\.html|robots\\.txt|manifest\\.json|.*\\.png).*$}",
            "/{path:^(?!api|static|assets|textures|favicon\\.ico|index\\.html|robots\\.txt|manifest\\.json|.*\\.png).*$}/**"
    })
    public String redirect() {
        return "forward:/index.html";
    }
}