---
title: "Redline.nvim"
date: 2027-01-02
tags: [coding,projects]
---

I built a neovim plugin in lua that runs opengrep in the background to scan individual files or projects for vulnerabilities. It shows the findings in a picker, along with some details about the finding and a code preview of the flagged code.

You can checkout the repo [here](https://github.com/f0rest3xplorer/redline.nvim.git).

You'll need the following prerequisites installed to use redline:
- Neovim 0.10+
- [Opengrep](https://github.com/opengrep/opengrep) (must be installed in your $PATH)
- [Snacks.nvim](https://github.com/folke/snacks.nvim)
- [render-markdown](https://github.com/MeanderingProgrammer/render-markdown.nvim)

Can easily be installed in LazyVim:

```vim
return {
  {
    "f0rest3xplorer/redline.nvim",
    dependencies = {
      "folke/snacks.nvim",
      "MeanderingProgrammer/render-markdown.nvim",
    },
    
    init = function()
      vim.api.nvim_create_user_command("RedLineProject", function()
        require("redline").project_scan()
      end, {})
      vim.api.nvim_create_user_command("RedLineFile", function()
        require("redline").file_scan()
      end, {})
      vim.api.nvim_create_user_command("RedLineResume", function()
        require("redline").resume_scan()
      end, {})
    end,
    keys = {
      { "<leader>Rp", "<cmd>RedLineProject<cr>", desc = "Project Scan" },
      { "<leader>Rf", "<cmd>RedLineFile<cr>", desc = "File Scan" },
      { "<leader>Rr", "<cmd>RedLineResume<cr>", desc = "Resume Last Scan" },
    },
    config = function()
      require("redline").setup()
    end,
  },

  {
    "folke/which-key.nvim",
    opts = function()
      local wk = require("which-key")
      wk.add({
        { "<leader>R", group = "RedLine", icon = "󰭎 " },
      })
    end,
  },
}
```